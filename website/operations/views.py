import csv
from datetime import timedelta
from io import BytesIO

import qrcode
from django.conf import settings
from django.contrib import messages
from django.db import transaction
from django.db.models import Q
from django.http import FileResponse, Http404, HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.utils import timezone
from django.utils.crypto import constant_time_compare
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from . import services, tasks
from .access import role, staff, workspace
from .forms import BookingForm, FindingForm
from .metrics import ACTIONS, kpis, window
from .models import (
    ACTIVE, Appointment, Bay, DiagnosticReport, ManagerAlertLog, Mechanic, NPSFeedback,
    PaymentRecord, RecommendationItem, ServiceType, Stage, WorkshopEvent, Zone,
)
from .services import Conflict
from .translations import LANGUAGES, language, translate


@never_cache
def set_language(request, lang):
    if lang not in LANGUAGES:
        raise Http404
    request.session["lang"] = lang
    previous = request.META.get("HTTP_REFERER", "")
    if not url_has_allowed_host_and_scheme(previous, {request.get_host()}, require_https=request.is_secure()):
        previous = reverse("home")
    return redirect(previous)


def home(request):
    return redirect({"Manager": "dashboard", "Mechanic": "workshop"}.get(role(request), "book"))


def partial(request):
    return request.headers.get("HX-Request") == "true"


def jobs():
    return Appointment.objects.select_related("bay", "vehicle", "mechanic", "service").prefetch_related("recommendations__report")


def board_data():
    occupied = {j.bay_id: j for j in jobs().filter(status__in=ACTIVE)}
    bays = list(Bay.objects.all())
    for bay in bays:
        bay.job = occupied.get(bay.pk)
    return {"bays": bays, "occupied": len(occupied), "free": len(bays)-len(occupied),
            "queue": Appointment.objects.filter(status=Stage.BOOKED).count()}


@staff(manager=True)
def dashboard(request):
    ctx = {**kpis(window(request)), **board_data(), "page": "dashboard",
           "baseline": services.BASELINE, "target": services.TARGET}
    return render(request, "dashboard.html", ctx)


@staff(manager=True)
def metrics(request):
    return render(request, "parts/cards.html", kpis(window(request)))


@staff(manager=True)
def export(request):
    data = kpis(window(request))
    response = HttpResponse(content_type="text/csv; charset=utf-8")
    response["Content-Disposition"] = f'attachment; filename="motioncare-{timezone.localdate()}.csv"'
    response.write("\ufeff")
    writer = csv.writer(response)
    def write_labels(*values):
        writer.writerow([translate(value, language(request)) for value in values])
    write_labels("Tbilisi Flagship", timezone.localdate(), "Days", data["days"], "Visits", data["visits"])
    write_labels("Indicator", "Value", "Unit", "Target", "Alert")
    for card in data["cards"]:
        write_labels(card["name"], card["value"], card["unit"], (">=" if card["low"] else "<=")+str(card["target"]), "Yes" if card["alert"] else "No")
    write_labels("Window", "2026 baseline", "Balanced target")
    writer.writerows(zip(services.WINDOWS, services.BASELINE, services.TARGET))
    write_labels("Year", "EBITDA (GEL)")
    writer.writerows([(2026, -450000), (2027, 184000), (2028, 892000)])
    return response


@staff(manager=True)
@require_POST
def action(request, action):
    try:
        log = services.intervene(action, workspace(request)["operator"])
        if action == "audit":
            return redirect("audit")
        messages.success(request, log.detail)
    except Conflict as exc:
        messages.warning(request, str(exc))
    return redirect(reverse("dashboard") + f"?days={window(request)}")


@staff(manager=True)
def activity(request):
    logs = list(ManagerAlertLog.objects.all()[:100])
    for log in logs:
        log.label = ACTIONS.get(log.action, log.action)
    return render(request, "activity.html", {"page":"activity", "logs":logs,
                  "events": WorkshopEvent.objects.order_by("-id")[:50]})


@staff(manager=True)
def audit(request):
    rows = DiagnosticReport.objects.select_related("appointment__mechanic").order_by("-created")
    return render(request, "audit.html", {"page":"audit", "reports": rows[:100]})


@staff
def architecture(request):
    return render(request, "architecture.html", {"page":"architecture"})


@staff
def workshop(request):
    ctx = {**board_data(), "page": "workshop", "zones": Zone.choices,
           "express_staff": Mechanic.objects.filter(zone=Zone.EXPRESS).count(),
           "complex_staff": Mechanic.objects.filter(zone=Zone.COMPLEX).count()}
    if request.GET.get("strip"):
        return render(request, "parts/strip.html", ctx)
    return render(request, "parts/board.html" if partial(request) else "workshop.html", ctx)


@staff
def bay(request, number):
    bay = get_object_or_404(Bay, pk=number)
    job = jobs().filter(bay=bay, status__in=ACTIVE).first()
    queue = jobs().filter(service__zone=bay.zone, status=Stage.BOOKED).order_by("scheduled")
    if request.method == "POST":
        pk = request.POST.get("job", "")
        if not pk.isdecimal() or not Appointment.objects.filter(pk=pk).exists():
            raise Http404
        try:
            if "assign" in request.POST:
                services.assign(pk, number)
            elif job and job.pk == int(pk):
                services.advance(pk, request.POST.get("stage"))
                if job.status == Stage.QC:
                    messages.success(request, translate("{0} is ready for pickup. Bay {1} is available.",
                                                        language(request), job.reference, number))
                    return redirect("workshop")
            else:
                raise Conflict("Bay assignment has changed.")
        except Conflict as exc:
            messages.error(request, str(exc))
        return redirect("bay", number)
    if partial(request):
        return render(request, "parts/decisions.html", {"job":job})
    return render(request, "bay.html", {"page":"workshop", "bay":bay, "job":job,
                  "queue_jobs": queue, "form":FindingForm(lang=language(request)), "stages": Stage.choices[1:]})


@staff
@require_POST
@transaction.atomic
def finding(request, number):
    job = get_object_or_404(Appointment.objects.select_for_update(), bay_id=number, status__in=ACTIVE, pk=request.POST.get("job"))
    form = FindingForm(request.POST, request.FILES, lang=language(request))
    if form.is_valid():
        report = form.save(commit=False)
        report.appointment = job
        report.save()
        if report.severity != "ok":
            values = form.cleaned_data
            RecommendationItem.objects.create(report=report, appointment=job, part=values["part"],
                part_cost=values["part_cost"] or 0, labor_cost=values["labor_cost"] or 0, minutes=values["minutes"] or 0)
        if report.media:
            tasks.submit(tasks.compress_image, report.pk)
        tasks.event(job, "inspection", f"Shared finding · {report.title}")
        messages.success(request, "Finding shared with the customer.")
        return redirect("bay", number)
    return render(request, "bay.html", {"page":"workshop", "bay":job.bay, "job":job, "form":form, "stages": Stage.choices[1:]})


@staff
def appointments(request):
    query = request.GET.get("q", "").strip()
    status = request.GET.get("status", "")
    rows = jobs().order_by("-scheduled")
    if query:
        rows = rows.filter(Q(vehicle__plate__icontains=query) | Q(vehicle__model__icontains=query))
    if status in Stage.values:
        rows = rows.filter(status=status)
    return render(request, "appointments.html", {"page":"appointments", "jobs":rows[:200],
                  "query":query, "status":status, "stages":Stage.choices, "bays":board_data()["bays"]})


@never_cache
def maintain(request):
    """Daily cleanup on hosts without a scheduler process. Vercel Cron sends CRON_SECRET as a bearer token."""
    expected = f"Bearer {settings.CRON_SECRET}"
    if not settings.CRON_SECRET or not constant_time_compare(request.headers.get("Authorization", ""), expected):
        return HttpResponse(status=401)
    return HttpResponse(f"Purged {tasks.maintain()} inspection records' media.", content_type="text/plain")


class EstimateInput(serializers.Serializer):
    service = serializers.PrimaryKeyRelatedField(queryset=ServiceType.objects.all())
    day = serializers.DateField()
    slot = serializers.TimeField()


@api_view(["GET"])
def estimate(request):
    data = EstimateInput(data=request.query_params)
    if not data.is_valid():
        errors = {}
        for field, reasons in data.errors.items():
            label = "Choose a valid service." if field == "service" else "Choose a valid date and time."
            errors[field] = [translate("This field is required." if reason.code == "required" else label,
                                       language(request)) for reason in reasons]
        return Response(errors, status=400)
    d = data.validated_data
    try:
        quote = services.quote(d["service"], services.slot_start(d["day"], d["slot"]))
    except Conflict as exc:
        return Response({"detail":translate(exc, language(request))}, status=409)
    return Response({**quote, "eta": timezone.localtime(quote["eta"]).isoformat(),
                     "total": str(quote["total"]), "duration": d["service"].duration})


def booking(request):
    form = BookingForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        try:
            job = services.book(form.cleaned_data)
            messages.success(request, "Booking confirmed. Save this private link to track your visit.")
            return redirect("portal", job.token)
        except Conflict as exc:
            form.add_error(None, str(exc))
    now = timezone.localtime()
    tomorrow = now.date()+timedelta(days=1)
    return render(request, "book.html", {"form":form, "page":"book", "services":ServiceType.objects.all(),
        "default_day": (now.date() if (now.hour, now.minute) < (18,30) else tomorrow).isoformat(),
        "max_day":(now.date()+timedelta(days=60)).isoformat(), "offer":services.flash_active(),
        "slots":[f"{h:02d}:{m:02d}" for h in range(9,19) for m in (0,30)]})


@staff(manager=True)
def demo_portal(request):
    job = Appointment.objects.filter(sample_id="flagship-65").first()
    if not job:
        return redirect("appointments")
    return redirect("portal", job.token)


def portal_data(token):
    job = get_object_or_404(jobs().select_related("payment__feedback").prefetch_related("reports__item"), token=token)
    return {"page":"portal", "job":job, "stages":Stage.choices[1:], "index":Stage.values.index(job.status),
            "pending":sum(i.decision == "pending" for i in job.recommendations.all()),
            "scores":range(11), "methods":["TBC","BOG","Apple Pay"]}


@never_cache
def portal(request, token, tab="status"):
    ctx = {**portal_data(token), "tab":tab}
    if partial(request):
        return render(request, f"parts/{tab}.html", ctx)
    return render(request, "portal.html", ctx)


@never_cache
@require_POST
def approve(request, token):
    job = get_object_or_404(Appointment, token=token)
    error = ""
    try:
        services.decide(job.pk, int(request.POST.get("item","")), request.POST.get("choice"))
    except (ValueError, TypeError) as exc:
        error = str(exc) if isinstance(exc, Conflict) else "Invalid recommendation."
    if partial(request):
        return render(request, "parts/report.html", {**portal_data(token), "error":error})
    if error:
        messages.error(request, error)
    return redirect("report", token)


@never_cache
def checkout(request, token):
    if request.method == "POST":
        job = get_object_or_404(Appointment, token=token)
        try:
            if "score" in request.POST:
                payment = get_object_or_404(PaymentRecord, appointment=job)
                score = request.POST["score"]
                if score not in [str(i) for i in range(11)]:
                    raise Conflict("Select a rating from 0 to 10.")
                NPSFeedback.objects.get_or_create(payment=payment, defaults={"score":int(score),
                    "comment":request.POST.get("comment","")[:500]})
            else:
                services.pay(job.pk, request.POST.get("method"))
        except Conflict as exc:
            messages.error(request, str(exc))
        return redirect("checkout", token)
    return portal(request, token, "checkout")


@never_cache
def qr(request, token):
    p = get_object_or_404(PaymentRecord, appointment__token=token, collected_at=None)
    buf = BytesIO()
    qrcode.make(request.build_absolute_uri(reverse("pickup", args=[p.pickup]))).save(buf, format="PNG")
    return HttpResponse(buf.getvalue(), content_type="image/png")


@staff
@never_cache
def pickup(request, key):
    payment = get_object_or_404(PaymentRecord, pickup=key)
    if request.method == "POST":
        PaymentRecord.objects.filter(pk=payment.pk, collected_at=None).update(collected_at=timezone.now())
        return redirect("pickup", key)
    return render(request, "pickup.html", {"payment":payment})


@never_cache
def media(request, pk, token=None):
    if not token and not role(request):
        raise Http404
    rows = DiagnosticReport.objects.filter(pk=pk)
    report = get_object_or_404(rows, appointment__token=token) if token else get_object_or_404(rows)
    if not report.media or report.expired:
        raise Http404
    try:
        return FileResponse(report.media.open("rb"))
    except FileNotFoundError:  # Hosts without a persistent disk drop uploads on restart.
        raise Http404
