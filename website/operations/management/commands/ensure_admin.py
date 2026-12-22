import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create the first manager from DJANGO_SUPERUSER_USERNAME and _PASSWORD. Existing users are never changed."

    def handle(self, **options):
        username = os.getenv("DJANGO_SUPERUSER_USERNAME")
        password = os.getenv("DJANGO_SUPERUSER_PASSWORD")
        users = get_user_model().objects
        if not username or not password:
            self.stdout.write("No admin credentials set. Skipped.")
        elif users.filter(username=username).exists():
            self.stdout.write("Admin already exists. Skipped.")
        else:
            users.create_superuser(username, os.getenv("DJANGO_SUPERUSER_EMAIL", ""), password)
            self.stdout.write("Admin created.")
