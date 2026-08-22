from rest_framework import serializers
from .models import Payment


class InstallmentPaymentCreateSerializer(serializers.Serializer):

    payment_method = serializers.ChoiceField(
        choices=[choice[0] for choice in Payment.METHOD_CHOICES]
    )

    transaction_id = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=255,
    )

    description = serializers.CharField(
        required=False,
        allow_blank=True,
    )
