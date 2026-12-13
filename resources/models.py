from django.db import models


class Resource(models.Model):

    class Category(models.TextChoices):
        STRESS = 'STRESS', 'Stress Management'
        ACADEMIC = 'ACADEMIC', 'Academic Pressure'
        EMOTIONAL = 'EMOTIONAL', 'Emotional Wellbeing'
        SELF_CARE = 'SELF_CARE', 'Self Care'
        RELATIONSHIPS = 'RELATIONSHIPS', 'Relationships'
        PROFESSIONAL = 'PROFESSIONAL', 'Professional Support'

    class ResourceType(models.TextChoices):
        BOOK = 'BOOK', 'Book'
        ARTICLE = 'ARTICLE', 'Article'
        VIDEO = 'VIDEO', 'Video'
        GUIDE = 'GUIDE', 'Guide'

    title = models.CharField(max_length=200)

    author = models.CharField(
        max_length=200,
        blank=True,
        default=''
    )

    category = models.CharField(
        max_length=30,
        choices=Category.choices
    )

    resource_type = models.CharField(
        max_length=20,
        choices=ResourceType.choices,
        default=ResourceType.GUIDE
    )

    description = models.TextField()

    content = models.TextField()

    external_link = models.URLField(
        blank=True,
        null=True
    )

    cover_image_url = models.URLField(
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