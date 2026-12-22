"""Background entry points. The local outbox simulates transport without sending SMS or calling an ERP."""
from datetime import timedelta
from io import BytesIO

from django.conf import settings
from django.core.files.base import ContentFile
from django.db import transaction
from django.utils import timezone
from PIL import Image, ImageOps

from .models import DiagnosticReport, WorkshopEvent


def submit(task, *args):
    def enqueue():
        if settings.CELERY_BROKER_URL:
            from motioncare.celery import app
            app.send_task(f"operations.{task.__name__}", args=args)
        else:
            task(*args)
    transaction.on_commit(enqueue)


def event(job, kind, detail, due=None):
    row = WorkshopEvent.objects.create(appointment=job, kind=kind, detail=detail, due=due or timezone.now())
    if not due:
        submit(process_events, row.pk)


def process_events(pk=None):
    due = WorkshopEvent.objects.filter(processed__isnull=True, due__lte=timezone.now())
    if pk:
        due = due.filter(pk=pk)
    # Replace this local receipt with an idempotent transport keyed by the event ID.
    return due.update(processed=timezone.now())


def compress_image(pk):
    report = DiagnosticReport.objects.filter(pk=pk, purged=False).first()
    if not report or not report.media or report.video or report.expired:
        return
    old = report.media.name
    with report.media.open("rb") as src, Image.open(src) as image:
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.thumbnail((1600, 1600))
        data = BytesIO()
        image.save(data, "JPEG", quality=82, optimize=True)
    report.media.save("photo.jpg", ContentFile(data.getvalue()), save=False)
    if DiagnosticReport.objects.filter(pk=pk, media=old, purged=False).update(media=report.media.name):
        report.media.storage.delete(old)
    else:
        report.media.storage.delete(report.media.name)


def maintain():
    process_events()
    rows = DiagnosticReport.objects.filter(created__lte=timezone.now()-timedelta(days=30), purged=False)
    count = 0
    for row in rows.iterator():
        if row.media:
            row.media.delete(save=False)
        row.media_url = row.demo_image = ""
        row.purged = True
        row.save(update_fields=["media", "media_url", "demo_image", "purged"])
        count += 1
    return count
