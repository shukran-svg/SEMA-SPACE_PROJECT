
from django.db import models
from django.conf import settings


class Donation(models.Model):
    donor_name = models.CharField(max_length=150, blank=True)

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    payment_reference = models.CharField(
        max_length=100,
        unique=True
    )

    payment_method = models.CharField(
        max_length=30,
        default="MPESA"
    )

    # M-Pesa Daraja integration fields
    phone_number = models.CharField(
        max_length=15,
        blank=True
    )

    mpesa_receipt_number = models.CharField(
        max_length=30,
        blank=True
    )

    checkout_request_id = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True
    )

    merchant_request_id = models.CharField(
        max_length=100,
        blank=True
    )

    result_code = models.IntegerField(
        null=True,
        blank=True
    )

    result_description = models.TextField(
        blank=True
    )

    callback_received_at = models.DateTimeField(
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=[
            ("PENDING", "Pending"),
            ("CONFIRMED", "Confirmed"),
            ("FAILED", "Failed"),
        ],
        default="PENDING"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Donation - KES {self.amount}"


class SupportApplication(models.Model):

    class SupportType(models.TextChoices):
        COUNSELLING = "COUNSELLING", "Professional Counselling"
        WELLNESS = "WELLNESS", "Wellness Programmes"
        OTHER = "OTHER", "Other Approved Support"

    class ApplicationStatus(models.TextChoices):
        PENDING = "PENDING", "Pending Review"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Not Approved"
        DISBURSED = "DISBURSED", "Support Disbursed"

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="fund_applications"
    )

    support_type = models.CharField(
        max_length=30,
        choices=SupportType.choices
    )

    amount_requested = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    reason = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=ApplicationStatus.choices,
        default=ApplicationStatus.PENDING
    )

    administrator_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.student.username} - {self.support_type}"


class FundTransaction(models.Model):

    class TransactionType(models.TextChoices):
        DONATION = "DONATION", "Donation"
        DISBURSEMENT = "DISBURSEMENT", "Student Support"

    transaction_type = models.CharField(
        max_length=20,
        choices=TransactionType.choices
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    reference = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.CharField(
        max_length=255
    )

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    application = models.OneToOneField(
        SupportApplication,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="disbursement"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.transaction_type} - KES {self.amount}"
