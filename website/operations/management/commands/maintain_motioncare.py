from django.core.management.base import BaseCommand
from operations.tasks import maintain


class Command(BaseCommand):
    help = "Process due simulated notifications and purge media older than 30 days."

    def handle(self, **options):
        self.stdout.write(f"Purged {maintain()} inspection records' media.")
