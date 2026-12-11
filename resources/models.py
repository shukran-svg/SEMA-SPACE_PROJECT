from django.db import models


class Resource(models.Model):

    class Category(models.TextChoices):
        # Main Wellness Hub categories
        ACADEMIC = 'ACADEMIC', 'Academic Wellness'
        EMOTIONAL = 'EMOTIONAL', 'Emotional Wellness'
        FINANCIAL = 'FINANCIAL', 'Financial Wellness'
        RELATIONSHIPS = 'RELATIONSHIPS', 'Relationships'
        SOCIAL = 'SOCIAL', 'Social Wellness'
        CAREER = 'CAREER', 'Career Wellness'

        # Existing categories retained for compatibility
        STRESS = 'STRESS', 'Stress Management'
        SELF_CARE = 'SELF_CARE', 'Self Care'
        PROFESSIONAL = 'PROFESSIONAL', 'Professional Support'

    class ResourceType(models.TextChoices):
        READ = 'READ', 'Read & Learn'
        WATCH = 'WATCH', 'Watch & Listen'
        PRACTICE = 'PRACTICE', 'Practice'

    title = models.CharField(max_length=200)

    category = models.CharField(
        max_length=30,
        choices=Category.choices
    )

    resource_type = models.CharField(
        max_length=20,
        choices=ResourceType.choices,
        default=ResourceType.READ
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