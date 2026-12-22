"""Optional Redis-backed worker. Start with celery -A motioncare.celery worker."""
import os
from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "motioncare.settings")
app = Celery("motioncare")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.conf.beat_schedule = {"maintenance": {"task": "operations.maintain", "schedule": 300.0}}


@app.task(name="operations.maintain")
def maintain():
    from operations.tasks import maintain
    return maintain()


@app.task(name="operations.compress_image")
def compress_image(pk):
    from operations.tasks import compress_image
    compress_image(pk)


@app.task(name="operations.process_events")
def process_events(pk):
    from operations.tasks import process_events
    process_events(pk)
