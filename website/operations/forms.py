from django import forms
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from PIL import Image, UnidentifiedImageError
from .models import DiagnosticReport, PartInventory, ServiceType
from .translations import DEFAULT_LANGUAGE, translate


class BookingForm(forms.Form):
    name = forms.CharField(max_length=100)
    phone = forms.CharField(max_length=30, validators=[RegexValidator(r"^\+?[0-9][0-9 ()-]{6,25}$", "Enter a valid phone number.")])
    model = forms.CharField(max_length=90)
    plate = forms.CharField(max_length=15)
    service = forms.ModelChoiceField(queryset=ServiceType.objects.all())
    day = forms.DateField()
    slot = forms.TimeField()


class FindingForm(forms.ModelForm):
    def __init__(self, *args, lang=DEFAULT_LANGUAGE, **kwargs):
        super().__init__(*args, **kwargs)
        self.lang = lang
        self.max_upload_mb = settings.MAX_UPLOAD_MB
        self.fields["media"].widget.attrs["data-max-mb"] = self.max_upload_mb
        part = self.fields["part"]
        part.empty_label = translate("Labor only", lang)
        part.label_from_instance = lambda obj: translate(
            "{0} ({1} available)", lang, translate(obj.name, lang), obj.stock - obj.reserved
        )
        severity = self.fields["severity"]
        severity.choices = [(key, translate(label, lang)) for key, label in severity.choices]

    part = forms.ModelChoiceField(queryset=PartInventory.objects.all(), required=False, empty_label="Labor only")
    part_cost = forms.DecimalField(max_digits=8, decimal_places=2, initial=0, min_value=0, required=False)
    labor_cost = forms.DecimalField(max_digits=8, decimal_places=2, initial=0, min_value=0, required=False)
    minutes = forms.IntegerField(min_value=0, max_value=480, initial=20, required=False)

    class Meta:
        model = DiagnosticReport
        fields = ["title", "severity", "description", "media", "media_url"]
        widgets = {"description": forms.Textarea(attrs={"rows": 2}),
                   "media": forms.FileInput(attrs={"accept": ".jpg,.jpeg,.png,.webp,.mp4,.webm"})}

    def clean_media_url(self):
        url = self.cleaned_data["media_url"]
        if url and not url.startswith("https://"):
            raise ValidationError("Use a secure HTTPS link.")
        return url

    def clean_media(self):
        upload = self.cleaned_data["media"]
        if not upload:
            return upload
        if upload.size > self.max_upload_mb*1024*1024:
            raise ValidationError(translate("Files must be under {0} MB.", self.lang, self.max_upload_mb))
        ext = upload.name.lower().split(".")[-1]
        header = upload.read(16)
        upload.seek(0)
        if (ext == "mp4" and header[4:8] == b"ftyp") or (ext == "webm" and header.startswith(bytes.fromhex("1a45dfa3"))):
            return upload
        try:
            img = Image.open(upload)
            if img.width*img.height > 24000000 or img.format != {"jpg":"JPEG","jpeg":"JPEG","webp":"WEBP","png":"PNG"}.get(ext):
                raise ValidationError("Use a JPEG, PNG or WebP up to 24 megapixels.")
            img.verify()
            upload.seek(0)
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError, SyntaxError):
            raise ValidationError("Choose a valid photo or MP4 / WebM video.")
        return upload

    def clean(self):
        data = super().clean()
        if data.get("media") and data.get("media_url"):
            self.add_error("media_url", "Choose a file or a URL.")
        if data.get("part_cost") and not data.get("part"):
            self.add_error("part", "Choose the stock item to reserve.")
        if data.get("severity") == "ok" and any(data.get(field) for field in ("part", "part_cost", "labor_cost")):
            self.add_error("severity", "OK findings cannot have charges.")
        return data
