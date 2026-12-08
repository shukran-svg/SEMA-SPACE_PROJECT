

# Create your models here.
from django.db import models


class Resource(models.Model):

    class Category(models.TextChoices):
        STRESS = 'STRESS', 'Stress Management'
        ACADEMIC = 'ACADEMIC', 'Academic Pressure'
        EMOTIONAL = 'EMOTIONAL', 'Emotional Wellbeing'
        SELF_CARE = 'SELF_CARE', 'Self Care'
        RELATIONSHIPS = 'RELATIONSHIPS', 'Relationships'
        PROFESSIONAL = 'PROFESSIONAL', 'Professional Support'

    title = models.CharField(max_length=200)

    category = models.CharField(
        max_length=30,
        choices=Category.choices
    )

    description = models.TextField()

    content = models.TextField()

    external_link = models.URLField(
        blank=True,
        null=True
    )

    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title