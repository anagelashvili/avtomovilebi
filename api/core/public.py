"""Public (no login) endpoints for the buyer side of the site."""

import re
import secrets

from django.conf import settings
from django.db import transaction
from datetime import timedelta

from django.db.models import Count, Max, Min, Prefetch, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import serializers, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import SimpleRateThrottle
from rest_framework.views import APIView

from . import notify
from .fields import normalize_phone, phone_lookup_hash
from .models import Application, Car, CarPhoto, CarViewDay, LeaseOffer, Organization

PUBLIC = {"authentication_classes": [], "permission_classes": [AllowAny]}


def _photo_url(request, photo):
    return request.build_absolute_uri(photo.image.url) if photo else None


class OfferSerializer(serializers.ModelSerializer):
    company = serializers.CharField(source="leasing_company.name")

    class Meta:
        model = LeaseOffer
        fields = ["id", "company", "term_months", "down_payment_gel", "monthly_gel"]


class CarCardSerializer(serializers.ModelSerializer):
    photo = serializers.SerializerMethodField()
    monthly_from = serializers.IntegerField()
    companies = serializers.SerializerMethodField()
    offers = OfferSerializer(many=True)  # cheapest monthly first
    seller = serializers.CharField(source="organization.name")
    seller_code = serializers.CharField(source="organization.code")
    fuel_label = serializers.CharField(source="get_fuel_display")
    transmission_label = serializers.CharField(source="get_transmission_display")

    class Meta:
        model = Car
        fields = [
            "id", "make", "model", "year", "body", "fuel", "fuel_label", "engine",
            "transmission_label", "mileage_km", "price_gel", "city", "updated_at",
            "photo", "monthly_from", "companies", "offers", "seller", "seller_code",
        ]

    def get_photo(self, car):
        photos = car.photos.all()
        return _photo_url(self.context["request"], photos[0] if photos else None)

    def get_companies(self, car):
        return sorted({o.leasing_company.name for o in car.offers.all()})


class CarDetailSerializer(CarCardSerializer):
    photos = serializers.SerializerMethodField()
    photo_credit = serializers.SerializerMethodField()
    body_label = serializers.CharField(source="get_body_display")

    class Meta(CarCardSerializer.Meta):
        fields = CarCardSerializer.Meta.fields + [
            "body_label", "condition", "description", "photos", "photo_credit",
        ]

    def get_photos(self, car):
        return [_photo_url(self.context["request"], p) for p in car.photos.all()]

    def get_photo_credit(self, car):
        photos = car.photos.all()
        return photos[0].credit if photos else ""


def public_cars():
    """Active cars that have at least one leasing offer."""
    return (
        Car.objects.filter(status=Car.Status.ACTIVE, offers__isnull=False)
        .select_related("organization")
        .annotate(monthly_from=Min("offers__monthly_gel"))
        .prefetch_related(
            Prefetch("photos", queryset=CarPhoto.objects.order_by("position", "id")),
            Prefetch("offers", queryset=LeaseOffer.objects.select_related("leasing_company").order_by("monthly_gel", "id")),
        )
        .distinct()
    )


def _int(value):
    return int(value) if value and str(value).isdigit() else None


class CarPagination(PageNumberPagination):
    page_size = 12


SORTS = {
    "new": "-updated_at",
    "price": "price_gel",
    "price_desc": "-price_gel",
    "monthly": "monthly_from",
}


class PublicCarList(APIView):
    """Filters: make, body, fuel (repeatable), price_min/max, year_min/max,
    monthly_max, company (organisation code), sort, page."""

    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]

    def get(self, request):
        q = request.query_params
        cars = public_cars()
        if q.get("make"):
            cars = cars.filter(make__iexact=q["make"])
        if q.get("body"):
            cars = cars.filter(body=q["body"])
        if q.getlist("fuel"):
            cars = cars.filter(fuel__in=q.getlist("fuel"))
        for param, lookup in (
            ("price_min", "price_gel__gte"), ("price_max", "price_gel__lte"),
            ("year_min", "year__gte"), ("year_max", "year__lte"),
            ("monthly_max", "monthly_from__lte"),
        ):
            if _int(q.get(param)) is not None:
                cars = cars.filter(**{lookup: _int(q.get(param))})
        if q.get("company"):
            cars = cars.filter(offers__leasing_company__code=q["company"])
        if q.get("seller"):  # cars a company sells itself (its company page)
            cars = cars.filter(organization__code=q["seller"])
        cars = cars.order_by(SORTS.get(q.get("sort"), "-updated_at"), "id")

        paginator = CarPagination()
        page = paginator.paginate_queryset(cars, request, view=self)
        data = CarCardSerializer(page, many=True, context={"request": request}).data
        return paginator.get_paginated_response(data)


class PublicCarDetail(APIView):
    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]

    def get(self, request, pk):
        car = get_object_or_404(public_cars(), pk=pk)
        return Response(CarDetailSerializer(car, context={"request": request}).data)


class ViewThrottle(SimpleRateThrottle):
    """Keeps one visitor from inflating a car's view count."""

    scope = "car_view"

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}


class PublicCarView(APIView):
    """The car page sends this once per visit, from the browser (the page
    itself is cached, so the server render can't count visitors)."""

    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]
    throttle_classes = [ViewThrottle]

    def post(self, request, pk):
        car = get_object_or_404(Car.objects.filter(status=Car.Status.ACTIVE), pk=pk)
        CarViewDay.record(car)
        return Response(status=status.HTTP_204_NO_CONTENT)


class PublicFilters(APIView):
    """Values for the catalog filter dropdowns."""

    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]

    def get(self, request):
        cars = Car.objects.filter(status=Car.Status.ACTIVE, offers__isnull=False)
        return Response({
            # Each public car's lowest monthly payment, so the budget slider
            # can say how many cars fit without asking the server each time.
            "monthly": sorted(public_cars().values_list("monthly_from", flat=True)),
            "makes": sorted(set(cars.values_list("make", flat=True))),
            "bodies": [{"value": v, "label": l} for v, l in Car.Body.choices],
            "fuels": [{"value": v, "label": l} for v, l in Car.Fuel.choices],
            "companies": [
                {"value": o.code, "label": o.name}
                for o in Organization.objects.filter(is_leasing=True).order_by("name")
            ],
        })


def public_companies():
    """Partner companies with how many cars they sell on the site."""
    return (
        Organization.objects.filter(Q(is_leasing=True) | Q(is_dealer=True))
        .annotate(
            cars_count=Count(
                "cars",
                filter=Q(cars__status=Car.Status.ACTIVE, cars__offers__isnull=False),
                distinct=True,
            ),
            offers_count=Count("offers", filter=Q(offers__car__status=Car.Status.ACTIVE), distinct=True),
            price_min=Min("cars__price_gel", filter=Q(cars__status=Car.Status.ACTIVE, cars__offers__isnull=False)),
            price_max=Max("cars__price_gel", filter=Q(cars__status=Car.Status.ACTIVE, cars__offers__isnull=False)),
            monthly_min=Min("offers__monthly_gel", filter=Q(offers__car__status=Car.Status.ACTIVE)),
        )
        .order_by("-cars_count", "name")
    )


def company_data(o, request):
    return {
        "code": o.code,
        "name": o.name,
        "logo": request.build_absolute_uri(o.logo.url) if o.logo else None,
        "is_leasing": o.is_leasing,
        "is_dealer": o.is_dealer,
        "cars_count": o.cars_count,
        "offers_count": o.offers_count,
        "phone": o.phone,
        "email": o.email,
        "address": o.address,
        "description": o.description,
        "financing_terms": o.financing_terms,
        "price_min": o.price_min,
        "price_max": o.price_max,
        "monthly_min": o.monthly_min,
    }


class PublicCompanies(APIView):
    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]

    def get(self, request):
        # Only companies that have something on the site.
        return Response([
            company_data(o, request) for o in public_companies() if o.cars_count or o.offers_count
        ])


class PublicCompanyDetail(APIView):
    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]

    def get(self, request, code):
        return Response(company_data(get_object_or_404(public_companies(), code=code), request))


class ApplicationCreateSerializer(serializers.Serializer):
    """Name, mobile, budget and consent; no other personal or financial data."""

    kind = serializers.ChoiceField(choices=Application.Kind.choices)
    car = serializers.IntegerField(required=False, allow_null=True)
    company = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    full_name = serializers.CharField(max_length=160)
    phone = serializers.CharField()
    budget = serializers.IntegerField(min_value=1, max_value=1_000_000)
    consent = serializers.BooleanField()

    def validate_full_name(self, value):
        value = " ".join(value.split())
        if len(value) < 2:
            raise serializers.ValidationError("მიუთითეთ სახელი და გვარი.")
        return value

    def validate_phone(self, value):
        digits = re.sub(r"[\s\-()]", "", value)
        digits = re.sub(r"^(\+?995)", "", digits)
        if not re.fullmatch(r"5\d{8}", digits):
            raise serializers.ValidationError("მიუთითეთ მობილურის ნომერი, მაგ. 555 12 34 56.")
        return digits

    def validate_consent(self, value):
        if not value:
            raise serializers.ValidationError("განაცხადის გასაგზავნად საჭიროა თანხმობა.")
        return value

    def validate(self, data):
        kind = data["kind"]
        if kind == Application.Kind.CAR:
            car = public_cars().filter(pk=data.get("car")).first() if data.get("car") else None
            if car is None:
                raise serializers.ValidationError({"car": "ავტომობილი ვერ მოიძებნა."})
            data["targets"] = [car_target(car)]
        elif kind == Application.Kind.COMPANY:
            company = Organization.objects.filter(code=data.get("company") or "", is_leasing=True).first()
            if company is None:
                raise serializers.ValidationError({"company": "კომპანია ვერ მოიძებნა."})
            data["targets"] = [(company, None, None)]
        else:
            data["targets"] = [(c, None, None) for c in companies_for_budget(data["budget"])]
            if not data["targets"]:
                raise serializers.ValidationError({"detail": "ამ ეტაპზე პარტნიორი კომპანია ვერ მოიძებნა."})
        return data


def car_target(car):
    """A car's application goes to the company whose car it is (with its own
    offer); a car sold by a plain dealer goes with its cheapest offer."""
    offers = list(car.offers.all())  # cheapest monthly first (public_cars)
    own = next((o for o in offers if o.leasing_company_id == car.organization_id), None)
    offer = own or offers[0]
    return (offer.leasing_company, car, offer)


def companies_for_budget(budget):
    """Partners with an offer within the monthly budget; if none, all partners."""
    leasing = Organization.objects.filter(is_leasing=True)
    fit = leasing.filter(
        offers__car__status=Car.Status.ACTIVE, offers__monthly_gel__lte=budget
    ).distinct()
    return list(fit) or list(leasing.filter(offers__car__status=Car.Status.ACTIVE).distinct()) or list(leasing)


# A second request to the same company (about the same car, or with no car)
# within this many days is refused: the first one is still being handled.
DUPLICATE_DAYS = 30


def open_duplicate(phone, company, car):
    return Application.objects.filter(
        phone_hash=phone_lookup_hash(normalize_phone(phone)),
        leasing_company=company,
        car=car,
        status__in=[Application.Status.NEW, Application.Status.ARRIVED],
        created_at__gte=timezone.now() - timedelta(days=DUPLICATE_DAYS),
    ).exists()


class ApplyThrottle(SimpleRateThrottle):
    """Limits applications per visitor IP.

    The site's server action forwards the visitor's IP in X-Client-IP, signed
    with the shared INTERNAL_API_TOKEN; anyone else is limited by their own IP.
    """

    scope = "apply"

    def get_cache_key(self, request, view):
        token = settings.INTERNAL_API_TOKEN
        ip = None
        if token and secrets.compare_digest(request.headers.get("X-Internal-Token", ""), token):
            ip = request.headers.get("X-Client-IP")
        return self.cache_format % {"scope": self.scope, "ident": ip or self.get_ident(request)}


class PublicApplicationCreate(APIView):
    authentication_classes = PUBLIC["authentication_classes"]
    permission_classes = PUBLIC["permission_classes"]
    throttle_classes = [ApplyThrottle]

    def post(self, request):
        # Honeypot: a hidden field people never fill in, bots often do.
        if request.data.get("website"):
            return Response({"detail": "განაცხადი ვერ გაიგზავნა."}, status=status.HTTP_400_BAD_REQUEST)
        s = ApplicationCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data
        first, _, last = d["full_name"].partition(" ")
        targets = [t for t in d["targets"] if not open_duplicate(d["phone"], t[0], t[1])]
        if not targets:
            return Response(
                {"detail": "თქვენი განაცხადი უკვე გაგზავნილია და განხილვის პროცესშია. სტატუსს ნახავთ გვერდზე „ჩემი განაცხადები“."},
                status=status.HTTP_409_CONFLICT,
            )
        with transaction.atomic():
            apps = [
                Application.objects.create(
                    kind=d["kind"], car=car, offer=offer, leasing_company=company,
                    first_name=first, last_name=last, phone=d["phone"],
                    budget_gel=d["budget"], consent_at=timezone.now(),
                )
                for company, car, offer in targets
            ]
            transaction.on_commit(lambda: notify.applications_created(apps))
        return Response(
            {
                "codes": [a.code for a in apps],
                "companies": [a.leasing_company.name for a in apps],
                "car": str(apps[0].car) if apps[0].car_id else "",
            },
            status=status.HTTP_201_CREATED,
        )
