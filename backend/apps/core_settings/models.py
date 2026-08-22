from django.db import models

# Create your models here.

class SystemSetting(models.Model):


    TYPE_CHOICES = [

        ("STRING", "String"),
        ("NUMBER", "Number"),
        ("BOOLEAN", "Boolean"),
        ("JSON", "JSON"),

    ]


    key = models.CharField(
        max_length=100,
        unique=True
    )


    value = models.TextField()


    value_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default="STRING"
    )


    description = models.TextField(
        blank=True
    )


    is_active = models.BooleanField(
        default=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    updated_at = models.DateTimeField(
        auto_now=True
    )


    def __str__(self):

        return self.key
    