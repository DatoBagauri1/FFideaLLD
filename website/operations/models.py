import uuid
from datetime import timedelta
from decimal import Decimal
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import F, Q
from django.utils import timezone


def media_path(instance, filename):
    return f"findings/{uuid.uuid4().hex}.{filename.rsplit('.', 1)[-1].lower()}"


class Zone(models.TextChoices):
    EXPRESS = "express", "Express"
    COMPLEX = "complex", "Complex"


class Customer(models.Model):
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=30, db_index=True)

    def __str__(self):
        return self.name


class Vehicle(models.Model):
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, related_name="vehicles")
    model = models.CharField(max_length=90)
    plate = models.CharField(max_length=15, db_index=True)

    def __str__(self):
        return f"{self.model} · {self.plate}"


class Bay(models.Model):
    number = models.PositiveSmallIntegerField(primary_key=True)
    zone = models.CharField(max_length=8, choices=Zone)

    class Meta:
        ordering = ["number"]
        constraints = [models.CheckConstraint(condition=(
            Q(number__range=(1, 8), zone="express") | Q(number__range=(9, 25), zone="complex")
        ), name="correct_zone")]

    def __str__(self):
        return f"{self.get_zone_display()} {self.number}"


class Mechanic(models.Model):
    name = models.CharField(max_length=90)
    zone = models.CharField(max_length=8, choices=Zone)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, blank=True, null=True, on_delete=models.SET_NULL)

    def __str__(self):
        return self.name


class ServiceType(models.Model):
    name = models.CharField(max_length=60, unique=True)
    duration = models.PositiveSmallIntegerField()
    price = models.DecimalField(max_digits=9, decimal_places=2)
    zone = models.CharField(max_length=8, choices=Zone)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.name


class PartInventory(models.Model):
    sku = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=100)
    stock = models.PositiveIntegerField()
    reserved = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [models.CheckConstraint(condition=Q(reserved__lte=F("stock")), name="enough_stock")]

    def __str__(self):
        return f"{self.name} ({self.stock - self.reserved} available)"


class Stage(models.TextChoices):
    BOOKED = "booked", "Booked"
    CHECKIN = "checkin", "Check-in"
    DIAGNOSTICS = "diagnostics", "Diagnostics"
    WORK = "work", "In progress"
    QC = "qc", "QC"
    READY = "ready", "Ready"


ACTIVE = (Stage.CHECKIN, Stage.DIAGNOSTICS, Stage.WORK, Stage.QC)


class Appointment(models.Model):
    token = models.UUIDField(default=uuid.uuid4, editable=False, unique=True)
    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, related_name="appointments")
    service = models.ForeignKey(ServiceType, on_delete=models.PROTECT)
    bay = models.ForeignKey(Bay, null=True, blank=True, on_delete=models.PROTECT)
    mechanic = models.ForeignKey(Mechanic, null=True, blank=True, on_delete=models.PROTECT)
    scheduled = models.DateTimeField(db_index=True)
    eta = models.DateTimeField()
    finished = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=15, choices=Stage, default=Stage.BOOKED, db_index=True)
    price = models.DecimalField(max_digits=9, decimal_places=2)
    discount = models.PositiveSmallIntegerField(default=0, validators=[MaxValueValidator(100)])
    wait_minutes = models.PositiveSmallIntegerField(null=True, blank=True)
    parts_minutes = models.PositiveSmallIntegerField(null=True, blank=True)
    online = models.BooleanField(default=True)
    sample_id = models.CharField(max_length=40, unique=True, null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=[field], condition=Q(status__in=ACTIVE), name=f"one_job_per_{field}")
            for field in ("bay", "mechanic")
        ]

    @property
    def reference(self):
        return f"MC-{self.pk:04d}"

    @property
    def savings(self):
        return (self.price * self.discount / 100).quantize(Decimal("0.01"))

    @property
    def total(self):
        return self.price - self.savings + sum(
            item.cost for item in self.recommendations.all() if item.decision == "approved"
        )

    @property
    def remaining(self):
        return max(0, round((self.eta - timezone.now()).total_seconds() / 60))

    @property
    def late(self):
        return self.status in ACTIVE and self.eta < timezone.now()

    def __str__(self):
        return self.reference


class DiagnosticReport(models.Model):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name="reports")
    title = models.CharField(max_length=100)
    description = models.TextField(max_length=1000)
    severity = models.CharField(max_length=12, choices=[("critical", "Critical"), ("recommended", "Recommended"), ("ok", "OK")])
    media = models.FileField(upload_to=media_path, blank=True)
    media_url = models.URLField(blank=True)
    demo_image = models.CharField(max_length=12, blank=True)
    created = models.DateTimeField(default=timezone.now)
    purged = models.BooleanField(default=False)

    @property
    def expired(self):
        return self.purged or self.created <= timezone.now() - timedelta(days=30)

    @property
    def video(self):
        return (self.media.name or self.media_url).lower().split("?")[0].endswith((".mp4", ".webm"))


class StoredFile(models.Model):
    """An upload kept by operations.storage.DatabaseStorage."""
    name = models.CharField(max_length=100, unique=True)
    content = models.BinaryField()

    def __str__(self):
        return self.name


class RecommendationItem(models.Model):
    report = models.OneToOneField(DiagnosticReport, on_delete=models.CASCADE, related_name="item")
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name="recommendations")
    part = models.ForeignKey(PartInventory, on_delete=models.PROTECT, null=True, blank=True)
    part_cost = models.DecimalField(max_digits=8, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    labor_cost = models.DecimalField(max_digits=8, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    minutes = models.PositiveSmallIntegerField(default=20)
    decision = models.CharField(max_length=10, default="pending", choices=[
        ("pending", "Pending"), ("approved", "Approved"), ("deferred", "Deferred")])

    @property
    def cost(self):
        return self.part_cost + self.labor_cost


class PaymentRecord(models.Model):
    appointment = models.OneToOneField(Appointment, on_delete=models.PROTECT, related_name="payment")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    method = models.CharField(max_length=10, choices=[("TBC", "TBC"), ("BOG", "BOG"), ("Apple Pay", "Apple Pay")])
    pickup = models.UUIDField(default=uuid.uuid4, unique=True)
    paid_at = models.DateTimeField(default=timezone.now)
    collected_at = models.DateTimeField(null=True, blank=True)

    @property
    def survey_at(self):
        return self.paid_at + timedelta(hours=48)


class NPSFeedback(models.Model):
    payment = models.OneToOneField(PaymentRecord, on_delete=models.CASCADE, related_name="feedback")
    score = models.PositiveSmallIntegerField(validators=[MaxValueValidator(10)])
    comment = models.CharField(max_length=500, blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)


class ManagerAlertLog(models.Model):
    action = models.CharField(max_length=24)
    actor = models.CharField(max_length=100)
    detail = models.CharField(max_length=255)
    created = models.DateTimeField(default=timezone.now)
    expires = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created"]


class WorkshopEvent(models.Model):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, null=True, blank=True)
    kind = models.CharField(max_length=32)
    detail = models.CharField(max_length=200)
    due = models.DateTimeField(default=timezone.now, db_index=True)
    processed = models.DateTimeField(null=True, blank=True)


class LoadSample(models.Model):
    """Observed bay utilization for an equal-length interval."""
    recorded = models.DateTimeField(db_index=True)
    utilization = models.PositiveSmallIntegerField()
