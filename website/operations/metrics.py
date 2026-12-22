from datetime import timedelta
from django.db.models import Avg, Count, F, Q
from django.utils import timezone

from .models import ACTIVE, Appointment, Bay, LoadSample, RecommendationItem, Stage
from .services import flash_active

# Small contextual reference curves show the case's intraday operating patterns.
INDICATORS = [
    ("Bay utilization", "gauge", "mint", "%", 65, "flash", "Activate flash offer", "Activate Off-Peak Flash Offer", [44,51,47,48,56,53,65,62,63,58,60,57,61,67,64,72]),
    ("Avg. wait time", "clock-3", "amber", "min", 20, "shift", "Shift mechanics", "Shift Mechanics to Express Zone", [37,40,39,50,45,47,43,38,39,35,46,49,44,55,52,60]),
    ("On-time completion", "circle-check-big", "blue", "%", 80, "notify", "Notify customers", "Auto-Notify Delayed Customers", [50,55,51,56,55,62,58,63,66,62,61,68,63,71,65,72]),
    ("Upsell conversion", "trending-up", "violet", "%", 16, "audit", "Audit videos", "Open Video Quality Audit Log", [10,13,12,16,11,13,14,10,9,11,16,14,15,13,15,12]),
    ("Parts wait time", "package", "red", "min", 15, "warehouse", "Escalate to warehouse", "Escalate to Warehouse", [12,15,13,14,11,16,15,13,17,18,14,16,15,21,17,19]),
]
ACTIONS = {item[5]: item[7] for item in INDICATORS}


def window(request):
    return {"7": 7, "30": 30}.get(request.GET.get("days"), 1)


def kpis(days):
    today = timezone.localdate()
    start = today - timedelta(days=days-1)
    jobs = Appointment.objects.filter(scheduled__date__range=(start, today))
    stats = jobs.aggregate(
        wait=Avg("wait_minutes"), parts=Avg("parts_minutes"), visits=Count("id"),
        ready=Count("finished"), timely=Count("id", filter=Q(finished__lte=F("eta"))),
    )
    decisions = RecommendationItem.objects.filter(appointment__in=jobs).exclude(decision="pending")
    sold = decisions.aggregate(n=Count("id"), yes=Count("id", filter=Q(decision="approved")))
    samples = LoadSample.objects.filter(recorded__date__range=(start, today)).aggregate(mean=Avg("utilization"), n=Count("id"))
    capacity = Bay.objects.count()
    live = 100 * Appointment.objects.filter(status__in=ACTIVE).count() / max(1, capacity)
    utilization = ((samples["mean"] or 0) * samples["n"] + live) / (samples["n"] + 1)
    values = [utilization, stats["wait"], stats["timely"]*100/stats["ready"] if stats["ready"] else None,
              sold["yes"]*100/sold["n"] if sold["n"] else None, stats["parts"]]
    cards = []
    for details, value in zip(INDICATORS, values):
        name, icon, color, unit, target, action, label, title, spark = details
        low = unit == "%"
        alert = value is not None and (value < target if low else value > target)
        cards.append(dict(name=name, icon=icon, color=color, unit=unit, target=target, action=action,
                          label=label, title=title, spark=",".join(map(str, spark)),
                          value=round(value) if value is not None else "—", low=low, alert=alert))
    return {"cards": cards, "days": days, "visits": stats["visits"], "offer": flash_active(),
            "alerts": [card for card in cards if card["alert"]]}
