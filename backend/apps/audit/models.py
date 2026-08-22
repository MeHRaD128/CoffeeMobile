from django.db import models
from django.conf import settings

# Create your models here.

class AuditLog(models.Model):


    ACTION_CHOICES = [

        ("CREATE", "Create"),
        ("UPDATE", "Update"),
        ("DELETE", "Delete"),
        ("APPROVE", "Approve"),
        ("REJECT", "Reject"),
        ("LOGIN", "Login"),
        ("LOGOUT", "Logout"),

    ]


    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs"
    )


    action = models.CharField(
        max_length=30,
        choices=ACTION_CHOICES
    )


    model_name = models.CharField(
        max_length=100
    )


    object_id = models.PositiveIntegerField(
        null=True,
        blank=True
    )


    description = models.TextField(
        blank=True
    )


    old_values = models.JSONField(
        null=True,
        blank=True
    )


    new_values = models.JSONField(
        null=True,
        blank=True
    )


    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    class Meta:
        ordering = [
            "-created_at"
        ]


    def __str__(self):
        return f"{self.action} - {self.model_name}"
    