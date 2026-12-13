import uuid

from django.conf import settings
from django.db import models


class CounsellingRequest(models.Model):

    class Category(models.TextChoices):
        ACADEMIC = 'ACADEMIC', 'Academic Stress'
        PERSONAL = 'PERSONAL', 'Personal Challenges'
        EMOTIONAL = 'EMOTIONAL', 'Emotional Support'
        RELATIONSHIPS = 'RELATIONSHIPS', 'Relationship Issues'
        OTHER = 'OTHER', 'Other'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        ASSIGNED = 'ASSIGNED', 'Assigned'
        SCHEDULED = 'SCHEDULED', 'Scheduled'
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='counselling_requests'
    )

    case_reference = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False
    )

    category = models.CharField(
        max_length=30,
        choices=Category.choices
    )

    description = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    counsellor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_counselling_cases'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    appointment_date = models.DateField(null=True, blank=True)

    appointment_time = models.TimeField(null=True, blank=True)

    # Counselling request review information
    rejection_reason = models.TextField(
        blank=True,
        default=""
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_counselling_requests'
    )

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.counsellor_id and self.status == self.Status.PENDING:
            self.status = self.Status.ASSIGNED

        super().save(*args, **kwargs)

    def __str__(self):
        return f"Case {self.case_reference}"