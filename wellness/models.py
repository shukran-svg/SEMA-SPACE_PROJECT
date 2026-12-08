from django.conf import settings
from django.db import models

# Create your models here.
class MoodCheckIn(models.Model):

    class Mood(models.TextChoices):
        VERY_LOW = 'VERY LOW', 'Very Low'
        LOW = 'LOW', 'Low'
        NEUTRAL = 'NEUTRAL', 'Neutral'
        GOOD = 'GOOD', 'Good'
        VERY_GOOD = 'VERY GOOD', 'Very Good'

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
    related_name='mood_checkins')

    mood = models.CharField(
        max_length=20,
        choices=Mood.choices,)

    stress_level = models.PositiveSmallIntegerField(
        choices =[
        (1, '1 - Very Low'),
        (2, '2 - Low'),
        (3, '3 - Moderate'),
        (4, '4 - High'),
        (5, '5 - Very High')
        ])
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.student.username} - {self.mood} - {self.stress_level} - {self.created_at}"