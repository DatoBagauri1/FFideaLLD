from django.contrib import admin
from . import models

for model in (models.Customer, models.Vehicle, models.Bay, models.Mechanic, models.ServiceType,
              models.PartInventory, models.Appointment, models.DiagnosticReport, models.RecommendationItem,
              models.PaymentRecord, models.NPSFeedback, models.ManagerAlertLog, models.WorkshopEvent, models.LoadSample):
    admin.site.register(model)
