
import base64
import requests
from datetime import datetime
from django.conf import settings


def get_access_token():
    """Generate an OAuth access token from Safaricom Daraja."""

    url = (
        f"{settings.DARAJA_BASE_URL}/oauth/v1/generate"
        "?grant_type=client_credentials"
    )

    credentials = (
        f"{settings.DARAJA_CONSUMER_KEY}:"
        f"{settings.DARAJA_CONSUMER_SECRET}"
    )

    encoded_credentials = base64.b64encode(
        credentials.encode()
    ).decode()

    headers = {
        "Authorization": f"Basic {encoded_credentials}"
    }

    response = requests.get(
        url,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()["access_token"]


def initiate_stk_push(phone_number, amount, account_reference):
    """Send an STK Push request to the customer's phone."""

    access_token = get_access_token()

    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")

    shortcode = settings.DARAJA_BUSINESS_SHORTCODE
    passkey = settings.DARAJA_PASSKEY

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode()
    ).decode()

    url = (
        f"{settings.DARAJA_BASE_URL}"
        "/mpesa/stkpush/v1/processrequest"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone_number,
        "PartyB": shortcode,
        "PhoneNumber": phone_number,
        "CallBackURL": settings.DARAJA_CALLBACK_URL,
        "AccountReference": account_reference[:12],
        "TransactionDesc": "SemaSpace Wellness Support"
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()
