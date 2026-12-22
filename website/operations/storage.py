from django.core.files.base import ContentFile
from django.core.files.storage import Storage

from .models import StoredFile


class DatabaseStorage(Storage):
    """Keep uploads in the database, for hosts without a permanent disk. Files are read whole, so keep them small."""

    def _open(self, name, mode="rb"):
        row = StoredFile.objects.filter(name=name).first()
        if not row:
            raise FileNotFoundError(name)
        return ContentFile(bytes(row.content), name)

    def _save(self, name, content):
        StoredFile.objects.create(name=name, content=b"".join(content.chunks()))
        return name

    def exists(self, name):
        return StoredFile.objects.filter(name=name).exists()

    def delete(self, name):
        StoredFile.objects.filter(name=name).delete()
