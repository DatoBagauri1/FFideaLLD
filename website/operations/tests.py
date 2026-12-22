"""Bilingual regression checks. Run with python manage.py test."""
from datetime import timedelta
from decimal import Decimal
from io import BytesIO, StringIO
from pathlib import Path
from unittest.mock import patch
import json
import os
import re
import subprocess
import sys

from django.conf import settings
from django.contrib.auth.models import Group, User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import CommandError, call_command
from django.test import Client, SimpleTestCase, TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
from PIL import Image

from .metrics import INDICATORS, kpis
from .models import (
    Appointment, Bay, DiagnosticReport, Mechanic, NPSFeedback,
    PartInventory, PaymentRecord, ServiceType, Stage, StoredFile,
)
from .translations import CLIENT_LABELS, KA, localize_detail


@override_settings(DEMO_MODE=True)
class MotionCareTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command("seed_motioncare", stdout=StringIO())
        cls.job = Appointment.objects.get(sample_id="flagship-65")
        cls.report = reverse("report", args=[cls.job.token])

    def test_dictionary_covers_templates_and_dynamic_labels(self):
        keys = set(CLIENT_LABELS.values())
        for template in (Path(settings.BASE_DIR) / "templates").rglob("*.html"):
            keys.update(re.findall(r"{% t '([^']+)'", template.read_text(encoding="utf-8")))
        keys.update(Stage.labels)
        keys.update(ServiceType.objects.values_list("name", flat=True))
        for indicator in INDICATORS:
            keys.update(indicator[i] for i in [0, 6, 7])
        self.assertEqual(keys - KA.keys(), set())

    @override_settings(DEBUG=True)
    def test_seed_and_baseline(self):
        call_command("seed_motioncare", stdout=StringIO())
        self.assertEqual(Bay.objects.count(), 25)
        self.assertEqual(Mechanic.objects.count(), 40)
        self.assertEqual(Appointment.objects.count(), 103)
        self.assertEqual([item["value"] for item in kpis(1)["cards"]], [61, 48, 62, 12, 18])

    def test_persistent_language_and_safe_redirects(self):
        page = self.client.get("/", follow=True)
        self.assertContains(page, '<html lang="ka">')
        self.assertContains(page, "მართვის პანელი")
        self.assertEqual(self.client.session["lang"], "ka")
        previous = "http://testserver/appointments/?status=booked"
        response = self.client.get("/set-language/en/", HTTP_REFERER=previous)
        self.assertEqual(response.url, previous)
        self.assertEqual(self.client.session["lang"], "en")
        for path, text in (("/dashboard/", "Operations dashboard"), ("/book/", "Oil &amp; Filters"),
                           ("/workshop/", "Bay dispatcher"), (self.report, "Front brake pads")):
            page = self.client.get(path)
            self.assertContains(page, '<html lang="en">')
            self.assertContains(page, text)
        self.assertContains(Client().get("/book/"), "სერვისის დაჯავშნა")
        self.assertEqual(self.client.get("/set-language/xx/").status_code, 404)
        self.assertEqual(self.client.session["lang"], "en")
        response = self.client.get("/set-language/ka/", HTTP_REFERER="https://example.org/exit")
        self.assertEqual(response.url, "/")
        self.assertContains(self.client.get(self.report), "წინა სამუხრუჭე ხუნდები")
        self.assertContains(self.client.get("/dashboard/export/"), "მაჩვენებელი")

    def test_partial_refreshes_use_the_same_language(self):
        checks = [
            ("/dashboard/metrics/", "პოსტების დატვირთვა", "Bay utilization"),
            ("/workshop/", "ხარისხის კონტროლი", "QC"),
            ("/workshop/1/", "პასუხის მოლოდინში", "Pending"),
            (self.report, "დადასტურება", "Approve"),
            (reverse("status", args=[self.job.token]), "მუშაობის პროცესში", "In progress"),
            (reverse("checkout", args=[self.job.token]), "მომსახურების ინვოისი", "Service invoice"),
        ]
        for lang in ("ka", "en"):
            self.client.get(f"/set-language/{lang}/")
            for path, ka, en in checks:
                response = self.client.get(path, HTTP_HX_REQUEST="true")
                self.assertContains(response, ka if lang == "ka" else en)
                self.assertNotContains(response, "<html")

    def test_display_language_never_grants_access(self):
        mechanic = User.objects.create_user("mechanic")
        mechanic.groups.add(Group.objects.get(name="Mechanics"))
        self.client.force_login(mechanic)
        for lang in ("ka", "en"):
            self.client.get(f"/set-language/{lang}/")
            self.assertEqual(self.client.get("/dashboard/").status_code, 403)
            board = self.client.get("/workshop/1/")
            self.assertNotContains(board, self.job.vehicle.customer.phone)
            self.assertNotContains(board, str(self.job.token))
        with self.settings(DEMO_MODE=False):
            public = Client()
            self.assertEqual(public.get("/workshop/").status_code, 302)
            self.assertContains(public.get(self.report), "კრიტიკული")
            self.assertNotContains(public.get(self.report), 'href="/dashboard/"')

    def test_eta_errors_and_action_history(self):
        self.assertContains(self.client.get("/api/eta/?service=9000"), "აირჩიეთ სწორი სერვისი.", status_code=400)
        self.client.post("/dashboard/action/shift/")
        self.assertContains(self.client.get("/dashboard/activity/"), "ექსპრესზონაში გადავიდა 2")
        self.client.get("/set-language/en/")
        self.assertContains(self.client.get("/dashboard/activity/"), "Moved 2 available mechanics")
        self.assertEqual(localize_detail("Checked in at Express 3.", "ka"), "ავტომობილი მიღებულია · ექსპრესპოსტი 3.")

    def test_defer_in_georgian_refresh_in_english(self):
        item = self.job.recommendations.first()
        initial = self.job.total, self.job.eta, item.part.reserved
        response = self.client.post(reverse("approve", args=[self.job.token]),
                                    {"item":item.pk, "choice":"deferred"}, HTTP_HX_REQUEST="true")
        self.assertContains(response, "გადადებულია")
        self.job.refresh_from_db()
        item.refresh_from_db()
        self.assertEqual(item.decision, "deferred")
        self.assertEqual((self.job.total, self.job.eta, item.part.reserved), initial)
        self.client.get("/set-language/en/")
        self.assertContains(self.client.get("/workshop/1/", HTTP_HX_REQUEST="true"), "Deferred")
        self.assertContains(self.client.get(self.report), "Deferred")

    def test_off_peak_booking_to_single_use_pickup(self):
        day = (timezone.localdate()+timedelta(days=1)).isoformat()
        payload = {"service":ServiceType.objects.get(name="Oil & Filters").pk, "day":day, "slot":"13:00"}
        quote = self.client.get("/api/eta/", payload).json()
        self.assertEqual(quote["total"], "162.00")
        booking = self.client.post("/book/", {**payload, "name":"Test Customer", "phone":"+995555123456",
                                             "plate":"ZZ-444-ZZ", "model":"Test SUV"})
        job = Appointment.objects.get(vehicle__plate="ZZ-444-ZZ")
        self.assertRedirects(booking, reverse("portal", args=[job.token]))
        bay = "/workshop/3/"
        self.client.post(bay, {"job":job.pk, "assign":"1"})
        self.client.post(bay, {"job":job.pk, "stage":"checkin"})
        self.client.get("/set-language/en/")
        part = PartInventory.objects.get(sku="BR-042")
        self.client.post(bay+"finding/", {"job":job.pk, "severity":"critical", "title":"Brake check",
                                          "description":"Replace front pads.", "part":part.pk,
                                          "part_cost":"35", "labor_cost":"15", "minutes":20})
        item = DiagnosticReport.objects.get(appointment=job).item
        self.client.get("/set-language/ka/")
        approve = reverse("approve", args=[job.token])
        for _ in range(2):
            response = self.client.post(approve, {"item":item.pk, "choice":"approved"}, HTTP_HX_REQUEST="true")
            self.assertContains(response, "დადასტურებულია")
        part.refresh_from_db()
        job.refresh_from_db()
        self.assertEqual(part.reserved, 1)
        self.assertEqual(job.total, Decimal("212.00"))
        for stage in ("diagnostics","work","qc"):
            self.client.post(bay, {"job":job.pk,"stage":stage})
        part.refresh_from_db()
        self.assertEqual(part.reserved, 0)
        checkout = reverse("checkout", args=[job.token])
        self.client.post(checkout, {"method":"Apple Pay"})
        payment = PaymentRecord.objects.get(appointment=job)
        self.assertEqual(payment.amount, Decimal("212.00"))
        qr = reverse("qr", args=[job.token])
        self.assertEqual(self.client.get(qr)["Content-Type"], "image/png")
        self.client.get("/set-language/en/")
        self.client.post(checkout, {"score":"9"})
        self.assertEqual(NPSFeedback.objects.get(payment=payment).score, 9)
        scan = reverse("pickup", args=[payment.pickup])
        self.assertContains(self.client.post(scan, follow=True), "Pass used")
        self.assertEqual(self.client.get(qr).status_code, 404)
        self.client.get("/set-language/ka/")
        self.assertContains(self.client.get(scan), "საშვი გამოყენებულია")

    def test_missing_upload_is_not_found(self):
        report = DiagnosticReport.objects.create(appointment=self.job, title="Lost", description="Lost",
                                                 severity="ok", media="findings/missing.jpg")
        self.assertEqual(self.client.get(reverse("portal-media", args=[self.job.token, report.pk])).status_code, 404)


@override_settings(MAX_UPLOAD_MB=1, CRON_SECRET="cron-test-secret", STORAGES={
    "default": {"BACKEND": "operations.storage.DatabaseStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
})
class DatabaseUploadTests(TestCase):
    """Uploads and cleanup on hosts without a disk or a scheduler."""

    @classmethod
    def setUpTestData(cls):
        with override_settings(DEBUG=True):
            call_command("seed_motioncare", stdout=StringIO())
        cls.job = Appointment.objects.get(sample_id="flagship-65")
        cls.manager = User.objects.create_superuser("boss", "", "pass")

    def share(self, content):
        self.client.force_login(self.manager)
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post(reverse("finding", args=[self.job.bay_id]), {
                "job": self.job.pk, "title": "Pads", "description": "Worn", "severity": "ok",
                "media": SimpleUploadedFile("pads.jpg", content, "image/jpeg")})

    def test_photo_is_resized_served_and_purged(self):
        photo = BytesIO()
        Image.new("RGB", (2400, 1200), "red").save(photo, "JPEG")
        self.assertEqual(self.share(photo.getvalue()).status_code, 302)
        report = DiagnosticReport.objects.get(title="Pads")
        self.assertEqual(StoredFile.objects.get().name, report.media.name)
        url = reverse("portal-media", args=[self.job.token, report.pk])
        response = self.client.get(url)
        self.assertEqual(response["Content-Type"], "image/jpeg")
        self.assertEqual(Image.open(BytesIO(b"".join(response))).size, (1600, 800))

        DiagnosticReport.objects.filter(pk=report.pk).update(created=timezone.now()-timedelta(days=31))
        for headers in ({}, {"Authorization": "Bearer wrong"}):
            self.assertEqual(self.client.get(reverse("maintain"), headers=headers).status_code, 401)
        self.assertEqual(StoredFile.objects.count(), 1)
        response = self.client.get(reverse("maintain"), headers={"Authorization": "Bearer cron-test-secret"})
        self.assertContains(response, "Purged 1")
        self.assertEqual(StoredFile.objects.count(), 0)
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_cleanup_is_closed_without_a_secret(self):
        with override_settings(CRON_SECRET=""):
            response = self.client.get(reverse("maintain"), headers={"Authorization": "Bearer "})
        self.assertEqual(response.status_code, 401)

    def test_upload_limit_follows_the_host(self):
        self.assertContains(self.share(b"0" * (1024*1024+1)), "ფაილის ზომა 1 მბ-ს არ უნდა აღემატებოდეს.")
        self.assertFalse(StoredFile.objects.exists())


class HostingSettingsTests(SimpleTestCase):
    """Load the settings in a new process, as each host does."""

    def load(self, **env):
        clean = {key: value for key, value in os.environ.items()
                 if not key.startswith(("DJANGO_", "POSTGRES_", "VERCEL", "RENDER", "DATABASE_", "MOTIONCARE_"))}
        code = ("import json; from motioncare import settings as s; print(json.dumps([s.DEBUG, s.ALLOWED_HOSTS, "
                "s.DATABASES['default'], s.STORAGES['default']['BACKEND'], s.MAX_UPLOAD_MB], default=str))")
        return subprocess.run([sys.executable, "-c", code], cwd=settings.BASE_DIR, capture_output=True, text=True,
                              env={**clean, "DJANGO_SECRET_KEY": "test", **env})

    def test_vercel_reads_a_pooled_database_url(self):
        result = self.load(VERCEL="1", VERCEL_PROJECT_PRODUCTION_URL="care.example",
                           DATABASE_URL="postgresql://us%40er:p%2Fw@db-pooler.example/shop?sslmode=require&channel_binding=require")
        debug, hosts, database, storage, limit = json.loads(result.stdout)
        self.assertEqual((debug, storage, limit), (False, "operations.storage.DatabaseStorage", 4))
        self.assertTrue({".vercel.app", "care.example"} <= set(hosts))
        self.assertEqual([database[key] for key in ("NAME", "USER", "PASSWORD", "HOST")],
                         ["shop", "us@er", "p/w", "db-pooler.example"])
        self.assertEqual(database["OPTIONS"], {"sslmode": "require", "channel_binding": "require"})

    def test_vercel_needs_a_database_and_never_defaults_to_debug(self):
        self.assertIn("Set DATABASE_URL", self.load(VERCEL="1").stderr)
        self.assertFalse(json.loads(self.load(DATABASE_URL="postgresql://u:p@db.example/shop").stdout)[0])


class HostingCommandTests(TestCase):
    """The test runner sets DEBUG=False, as on the hosted site."""

    def seed(self, **options):
        out = StringIO()
        call_command("seed_motioncare", stdout=out, **options)
        return out.getvalue()

    def test_hosted_seed_needs_opt_in_and_an_empty_database(self):
        with patch.dict(os.environ):
            os.environ.pop("MOTIONCARE_SEED_DEMO", None)
            self.assertRaises(CommandError, self.seed, if_empty=True)
            os.environ["MOTIONCARE_SEED_DEMO"] = "1"
            self.assertRaises(CommandError, self.seed)
            self.assertEqual(Appointment.objects.count(), 0)
            self.assertIn("Seeded 103", self.seed(if_empty=True))
            self.assertIn("skipped", self.seed(if_empty=True))
            self.assertEqual(Appointment.objects.count(), 103)

    def test_seed_never_touches_existing_data(self):
        Bay.objects.create(number=1, zone="express")
        with patch.dict(os.environ, MOTIONCARE_SEED_DEMO="1"):
            self.assertIn("skipped", self.seed(if_empty=True))
        self.assertEqual((Bay.objects.count(), Mechanic.objects.count()), (1, 0))

    def test_ensure_admin_creates_once_and_keeps_password(self):
        for password in ("first-Pass-9921", "second-Pass-9921"):
            with patch.dict(os.environ, DJANGO_SUPERUSER_USERNAME="boss", DJANGO_SUPERUSER_PASSWORD=password):
                call_command("ensure_admin", stdout=StringIO())
        user = User.objects.get()
        self.assertTrue(user.is_superuser and user.check_password("first-Pass-9921"))
