"""Email and SMS to the buyer.

SMS goes through `send_sms`, which only logs until a Georgian SMS provider
is chosen; swap the body of `send_sms` for the provider's API call then.
"""

import logging

from django.conf import settings

log = logging.getLogger(__name__)


def send_sms(phone, text):
    log.info("SMS to %s: %s", phone[-4:].rjust(len(phone), "*"), text)


def applications_created(apps):
    """One SMS per request, even when a general request went to several companies."""
    first = apps[0]
    if len(apps) == 1:
        text = (
            f"თქვენი განაცხადი გაეგზავნა კომპანიას {first.leasing_company.name}. "
            f"კოდი: {first.code}. კომპანიაში მისვლისას დაასახელეთ ეს კოდი."
        )
    else:
        pairs = "; ".join(f"{a.leasing_company.name}: {a.code}" for a in apps)
        text = f"თქვენი განაცხადი გაეგზავნა {len(apps)} კომპანიას. კოდები — {pairs}. რომელ კომპანიასაც მიმართავთ, დაასახელეთ მისი კოდი."
    send_sms(first.phone, text)


def application_opened(app):
    send_sms(
        app.phone,
        f"{app.leasing_company.name}-მ გახსნა თქვენი განაცხადი {app.code}. "
        f"თუ ეს თქვენ არ ხართ, დაგვირეკეთ: {settings.SUPPORT_PHONE}.",
    )
