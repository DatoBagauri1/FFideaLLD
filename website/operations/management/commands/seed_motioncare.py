import os
from datetime import datetime, time, timedelta
from decimal import Decimal

from django.apps import apps
from django.conf import settings
from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from operations.models import (
    Appointment, Bay, Customer, DiagnosticReport, LoadSample, Mechanic, PartInventory,
    RecommendationItem, ServiceType, Stage, Vehicle,
)
from operations.services import BASELINE

SERVICES = [
    ("Oil & Filters", 45, "180", "express"), ("Tires", 45, "100", "express"),
    ("Diagnostics", 90, "100", "complex"), ("Suspension", 240, "500", "complex"),
    ("Complex Repair", 300, "546.67", "complex"),
]
NAMES = "Nika Luka Ana Giorgi Mariam Davit Nino Irakli Sandro Saba Lela Giga Tako Levan Beka Vakho Shota Salome Data Tornike".split()
SURNAMES = "Japaridze Beridze Maisuradze Lomidze Kapanadze Gelashvili Tsiklauri Chikovani Abashidze Kvaratskhelia Kalandadze Tsereteli".split()
CARS = ["BMW X5", "Toyota RAV4", "Mercedes C 200", "Lexus RX 350", "Audi Q5", "Ford Fusion",
        "Toyota Prius", "Kia Sportage", "Nissan Rogue", "Mazda CX-5", "Subaru Forester", "Hyundai Tucson"]
BAYS = [1, 2, 4, 5, 7, 8, 9, 11, 12, 14, 15, 17, 20, 21, 24]
ACTIVE_INDICES = [65, 66, 67, 68, 69, 70, 72, 74, 76, 78, 80, 83, 90, 92, 96]
STAGES = ["work", "diagnostics", "work", "qc", "work", "checkin", "work", "diagnostics",
          "work", "qc", "work", "work", "diagnostics", "qc", "work"]


class Command(BaseCommand):
    help = "Seed one Tbilisi demo day with 103 appointments. Safe to repeat."

    def add_arguments(self, parser):
        parser.add_argument("--if-empty", action="store_true",
                            help="Do nothing if any workshop data exists. Required outside development.")

    @transaction.atomic
    def handle(self, **options):
        if not settings.DEBUG and not (options["if_empty"] and os.getenv("MOTIONCARE_SEED_DEMO") == "1"):
            raise CommandError("Outside development, set MOTIONCARE_SEED_DEMO=1 and pass --if-empty.")
        if options["if_empty"] and any(model.objects.exists() for model in apps.get_app_config("operations").get_models()):
            self.stdout.write("Workshop data exists. Seeding skipped.")
            return
        for name in ("Managers", "Mechanics"):
            Group.objects.get_or_create(name=name)
        for n in range(1, 26):
            Bay.objects.get_or_create(number=n, defaults={"zone": "express" if n <= 8 else "complex"})
        mechanics = []
        for n in range(40):
            name = f"{NAMES[n%20]} {SURNAMES[(n+n//20*3)%12]}"
            mechanics.append(Mechanic.objects.get_or_create(name=name, defaults={"zone": "express" if n < 13 else "complex"})[0])
        services = [ServiceType.objects.get_or_create(name=name, defaults={"duration": duration, "price": Decimal(price), "zone": zone})[0]
                    for name, duration, price, zone in SERVICES]
        parts = [PartInventory.objects.get_or_create(sku=sku, defaults={"name": name, "stock": stock})[0]
                 for sku, name, stock in [("BR-042", "Front brake pads", 18), ("AC-018", "Cabin air filter", 35),
                     ("OL-220", "Oil filter", 84), ("SU-220", "Control arm", 8), ("TI-150", "All-season tire", 22)]]
        existing = Appointment.objects.filter(sample_id="flagship-65").first()
        if existing:
            self.stdout.write(f"Already seeded. Customer demo at /portal/{existing.token}/")
            return
        now = timezone.localtime()
        start = timezone.make_aware(datetime.combine(now.date(), time(9)))
        for n, value in enumerate([56, 59, 54, 61, 57, 62, 64, 58, 66, 61, 67, 72, 65, 59, 62, 62]):
            LoadSample.objects.create(recorded=start+timedelta(minutes=n*35), utilization=value)
        i = done = 0
        for period, count in enumerate(BASELINE):
            for j in range(count):
                scheduled = start + timedelta(minutes=period*120 + j*120//count)
                active = i in ACTIVE_INDICES
                k = ACTIVE_INDICES.index(i) if active else i % 15
                bay = BAYS[k]
                service = services[k%2 if bay<=8 else 2+k%3]
                mechanic = mechanics[k if bay<=8 else k+7]
                name = f"{NAMES[(i+6)%20]} {SURNAMES[i//10]}"
                customer = Customer.objects.create(name=name, phone=f"+99555501{i:04d}")
                vehicle = Vehicle.objects.create(customer=customer, model=CARS[k%12],
                    plate=f"{chr(65+i%26)}B-{100+i}-MC")
                ready = not active and i not in (99, 101, 102)
                eta = scheduled + timedelta(minutes=service.duration+15)
                if active:
                    eta = now + timedelta(minutes=[49, 22, -12, 8, 26, 41, 179, 52, -7, 16, 82, 153, 92, 12, 65][k])
                job = Appointment.objects.create(
                    sample_id=f"flagship-{i}", vehicle=vehicle, service=service, scheduled=scheduled,
                    bay_id=bay if active or ready else None, mechanic=mechanic if active or ready else None,
                    price=service.price, discount=10 if period>=2 else 0, online=i%9 in (0, 1) and i!=100,
                    status=STAGES[k] if active else Stage.READY if ready else Stage.BOOKED, eta=eta,
                    finished=eta+timedelta(minutes=-8 if done*53%85 < 53 else 12) if ready else None,
                    wait_minutes=[75, 42, 29, 22, 15][period] if ready or active else None,
                    parts_minutes=14+i%9 if ready else None,
                )
                if ready and done < 25:
                    report = DiagnosticReport.objects.create(appointment=job, title="Cabin filter replacement",
                        severity="recommended", description="Debris is reducing airflow.", demo_image="filter")
                    RecommendationItem.objects.create(appointment=job, report=report, part=parts[1], part_cost=45,
                        labor_cost=15, decision="approved" if done%9 == 0 else "deferred")
                if ready:
                    done += 1
                if active and k in (0, 1, 6):
                    for title, desc, severity, image, part, cost, labor, minutes in [
                        ("Front brake pads", "The front pads are worn close to the service limit. Replace both sides before your next trip.", "critical", "brakes", parts[0], 160, 60, 35),
                        ("Cabin air filter", "Dust and leaves are restricting airflow. A fresh filter will improve ventilation.", "recommended", "filter", parts[1], 45, 15, 10),
                        ("Tire tread", "Tread depth is within the safe range on all four tires. No action needed.", "ok", "tire", None, 0, 0, 0),
                    ]:
                        report = DiagnosticReport.objects.create(appointment=job, title=title, description=desc, severity=severity, demo_image=image)
                        if part:
                            RecommendationItem.objects.create(appointment=job, report=report, part=part,
                                part_cost=cost, labor_cost=labor, minutes=minutes)
                    if k == 0:
                        self.stdout.write(f"Customer demo at /portal/{job.token}/")
                i += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {i} visits, 40 mechanics and 25 bays. Open /dashboard/"))
