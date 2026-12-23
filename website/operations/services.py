"""Transaction boundaries for scheduling, dispatch, recommendations and checkout."""
from datetime import datetime, time, timedelta
from decimal import Decimal
from math import ceil

from django.db import transaction
from django.db.models import F, Q
from django.utils import timezone

from .models import (
    ACTIVE, Appointment, Bay, Customer, ManagerAlertLog, Mechanic, PartInventory,
    PaymentRecord, RecommendationItem, ServiceType, Stage, Vehicle, Zone,
)
from .tasks import event

BASELINE = [38, 27, 15, 14, 9]
TARGET = [22, 22, 21, 20, 18]
WINDOWS = ["09–11", "11–13", "13–15", "15–17", "17–19"]


class Conflict(ValueError):
    """A stale or unavailable operation displayed to the user."""


def slot_start(day, slot):
    if slot.minute not in (0, 30) or not 9 <= slot.hour < 19 or slot.second or slot.microsecond:
        raise Conflict("Choose a half-hour slot between 09:00 and 18:30.")
    start = timezone.make_aware(datetime.combine(day, slot))
    if start <= timezone.now() or day > timezone.localdate() + timedelta(days=60):
        raise Conflict("Select a future time within 60 days.")
    return start


def flash_active():
    return ManagerAlertLog.objects.filter(action="flash", expires__gt=timezone.now()).exists()


def quote(service, start):
    """Forecast queue from baseline two-hour demand and overlapping work in this zone."""
    local = timezone.localtime(start)
    capacity = Bay.objects.filter(zone=service.zone).count()
    if not capacity:
        raise Conflict("There are no bays configured for this service.")
    load = Appointment.objects.filter(
        service__zone=service.zone, scheduled__lt=start+timedelta(minutes=service.duration),
        eta__gt=start,
    ).exclude(status=Stage.READY).count()
    if load >= capacity:
        raise Conflict("This slot is full. Try another time.")
    demand = BASELINE[(local.hour - 9) // 2]
    delay = 5 * ceil((demand / 38 * 15 + load / capacity * 30) / 5)
    discount = (15 if flash_active() else 10) if local.hour >= 13 else 0
    return {
        "eta": start + timedelta(minutes=service.duration + delay), "wait": delay,
        "discount": discount, "load": load, "capacity": capacity,
        "total": service.price - (service.price * discount / 100).quantize(Decimal("0.01")),
    }


@transaction.atomic
def book(data):
    service = data["service"]
    list(Bay.objects.select_for_update().filter(zone=service.zone))
    start = slot_start(data["day"], data["slot"])
    estimate = quote(service, start)
    plate = data["plate"].upper()
    if Appointment.objects.filter(vehicle__plate=plate, scheduled__lt=estimate["eta"], eta__gt=start).exclude(status=Stage.READY).exists():
        raise Conflict("This vehicle already has an overlapping visit.")
    customer, _ = Customer.objects.get_or_create(name=data["name"], phone=data["phone"])
    vehicle, _ = Vehicle.objects.get_or_create(customer=customer, model=data["model"], plate=plate)
    job = Appointment.objects.create(vehicle=vehicle, service=service, scheduled=start, price=service.price,
                                    eta=estimate["eta"], discount=estimate["discount"])
    event(job, "booking_sms", "Booking confirmed. Private tracking link issued.")
    return job


def available_mechanics(zone):
    busy = Appointment.objects.filter(status__in=ACTIVE, mechanic__isnull=False).values("mechanic_id")
    return Mechanic.objects.filter(zone=zone).exclude(pk__in=busy)


@transaction.atomic
def assign(pk, bay_id):
    bay = Bay.objects.select_for_update().get(pk=bay_id)
    job = Appointment.objects.select_for_update().get(pk=pk)
    if job.status != Stage.BOOKED or job.service.zone != bay.zone or bay.appointment_set.filter(status__in=ACTIVE).exists():
        raise Conflict("Assignment changed. Select an open bay in the correct zone.")
    mechanic = available_mechanics(bay.zone).select_for_update().order_by("id").first()
    if not mechanic:
        raise Conflict("All mechanics in this zone are busy.")
    now = timezone.now()
    job.wait_minutes = max(0, int((now - job.scheduled).total_seconds() / 60))
    job.bay, job.mechanic, job.status = bay, mechanic, Stage.CHECKIN
    job.eta = now + timedelta(minutes=job.service.duration)
    job.save()
    event(job, "checkin", f"Checked in at {bay}.")


@transaction.atomic
def advance(pk, expected):
    job = Appointment.objects.select_for_update().get(pk=pk)
    if job.status != expected or expected not in ACTIVE:
        raise Conflict("The job has changed. Check its current stage.")
    job.status = Stage.values[Stage.values.index(job.status)+1]
    if job.status == Stage.READY:
        if job.recommendations.filter(decision="pending").exists():
            raise Conflict("Waiting for the customer to approve or defer the open findings.")
        job.finished = timezone.now()
        for item in job.recommendations.filter(decision="approved", part__isnull=False).order_by("part_id"):
            PartInventory.objects.filter(pk=item.part_id).update(stock=F("stock")-1, reserved=F("reserved")-1)
    job.save(update_fields=["status", "finished"])
    event(job, "status_sms", f"Service stage updated to {job.get_status_display()}.")


@transaction.atomic
def decide(job_id, item_id, choice):
    job = Appointment.objects.select_for_update().get(pk=job_id)
    item = RecommendationItem.objects.select_for_update().filter(appointment=job, pk=item_id).first()
    if not item or choice not in ("approved", "deferred"):
        raise Conflict("Invalid recommendation.")
    if item.decision == choice:
        return
    if item.decision != "pending" or job.status not in ACTIVE:
        raise Conflict("This recommendation is already closed.")
    if choice == "approved":
        if item.part_id:
            changed = PartInventory.objects.filter(pk=item.part_id, reserved__lt=F("stock")).update(reserved=F("reserved")+1)
            if not changed:
                raise Conflict("Part unavailable. Please contact the service desk or defer this item.")
            event(job, "erp_reserve", f"Reserved one {item.part.sku}.")
        job.eta = max(timezone.now(), job.eta) + timedelta(minutes=item.minutes)
        if job.status == Stage.QC:
            job.status = Stage.WORK
        job.save(update_fields=["eta", "status"])
    item.decision = choice
    item.save(update_fields=["decision"])
    event(job, "board", f"{item.report.title} · {choice}")


@transaction.atomic
def pay(job_id, method):
    job = Appointment.objects.select_for_update().get(pk=job_id)
    if job.status != Stage.READY or method not in dict(PaymentRecord._meta.get_field("method").choices):
        raise Conflict("Payment requires a ready vehicle and a valid payment method.")
    payment, created = PaymentRecord.objects.get_or_create(appointment=job, defaults={"amount": job.total, "method": method})
    if created:
        event(job, "receipt", "Simulated payment complete. Pickup pass issued.")
        event(job, "nps_sms", "48-hour follow-up survey reminder.", payment.survey_at)
    return payment


@transaction.atomic
def intervene(action, actor):
    now = timezone.now()
    expires = None
    if action == "flash":
        if flash_active():
            raise Conflict("A flash offer is already active.")
        expires = now + timedelta(hours=2)
        detail = "15% off new off-peak bookings for the next two hours, including free QC."
    elif action == "shift":
        ids = list(available_mechanics(Zone.COMPLEX).select_for_update().order_by("-pk").values_list("pk", flat=True)[:2])
        if not ids or Mechanic.objects.filter(zone=Zone.COMPLEX).count() - len(ids) < 17:
            raise Conflict("No spare mechanics can move without reducing complex bay coverage.")
        Mechanic.objects.filter(pk__in=ids).update(zone=Zone.EXPRESS)
        detail = f"Moved {len(ids)} available mechanics to the express zone."
    elif action == "notify":
        jobs = Appointment.objects.filter(eta__lt=now, status__in=ACTIVE).exclude(
            pk__in=Appointment.objects.filter(workshopevent__kind="delay_sms", workshopevent__due__gte=now-timedelta(hours=1))
        )
        total = 0
        for job in jobs:
            event(job, "delay_sms", "Work is taking longer than planned. Follow the tracking link for updates.")
            total += 1
        detail = f"Sent {total} simulated delay alerts. Repeat alerts are suppressed for one hour."
    elif action == "audit":
        detail = "Opened the inspection media quality audit."
    elif action == "warehouse":
        detail = "Escalated the parts delay to the warehouse queue."
        event(None, "warehouse", detail)
    else:
        raise Conflict("Unknown management action.")
    return ManagerAlertLog.objects.create(actor=actor, action=action, detail=detail, expires=expires)
