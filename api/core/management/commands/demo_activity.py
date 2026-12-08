"""Example activity for the demo companies, so the partner overview page has
something to show: page views and test applications over the last 60 days.

    python manage.py demo_activity

Only for the local demo database (refuses when DEBUG is off). Test
applications use the name "სატესტო კლიენტი" and are replaced on each run.
"""

import random
from datetime import datetime, time, timedelta

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from core.models import Application, Car, CarViewDay, LeaseOffer

TEST_NAME = "სატესტო კლიენტი"
DAYS = 60


class Command(BaseCommand):
    help = "Adds example views and test applications for the demo companies."

    def handle(self, *args, **opts):
        if not settings.DEBUG:
            raise CommandError("Only for the local demo (DEBUG=1).")
        rnd = random.Random(7)
        today = timezone.localdate()
        cars = list(Car.objects.filter(status=Car.Status.ACTIVE, organization__code__startswith="demo-"))
        if not cars:
            raise CommandError("No demo cars; run seed_demo first.")

        CarViewDay.objects.filter(car__in=cars).delete()
        rows = []
        for car in cars:
            base = rnd.randint(4, 30)
            for i in range(DAYS):
                rows.append(CarViewDay(car=car, day=today - timedelta(days=i), count=max(0, base + rnd.randint(-4, 8))))
        CarViewDay.objects.bulk_create(rows)

        Application.objects.filter(first_name=TEST_NAME).delete()
        offers = list(LeaseOffer.objects.filter(car__in=cars).select_related("car"))
        made = 0
        for i in range(DAYS):
            day = today - timedelta(days=i)
            for _ in range(rnd.choice([0, 1, 1, 2, 2, 3])):
                offer = rnd.choice(offers)
                at = timezone.make_aware(datetime.combine(day, time(rnd.randint(9, 20), rnd.randint(0, 59))))
                app = Application.objects.create(
                    kind=Application.Kind.CAR, car=offer.car, offer=offer, first_name=TEST_NAME,
                    phone=f"5990{rnd.randint(10000, 99999)}", budget_gel=rnd.choice([300, 450, 600, 750, 900, 1200, 2000]),
                    consent_at=at,
                )
                arrived = rnd.random() < 0.3 and i > 0
                Application.objects.filter(pk=app.pk).update(
                    created_at=at,
                    status=Application.Status.ARRIVED if arrived else Application.Status.NEW,
                    opened_at=at + timedelta(days=1) if arrived else None,
                )
                made += 1
        self.stdout.write(f"{len(rows)} view rows, {made} test applications.")
