from rest_framework import serializers

# ---------------------------------------------------------
# Customer Information
# ---------------------------------------------------------


class CustomerFinancialInfoSerializer(serializers.Serializer):

    id = serializers.IntegerField()

    full_name = serializers.CharField()

    national_id = serializers.CharField()

    mobile_number = serializers.CharField()

    status = serializers.CharField()

    created_at = serializers.DateTimeField()


# ---------------------------------------------------------
# Credit Profile
# ---------------------------------------------------------


class CustomerCreditSerializer(serializers.Serializer):

    credit_score = serializers.IntegerField()

    status = serializers.CharField()

    credit_limit = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    used_credit = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    available_credit = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )


# ---------------------------------------------------------
# Financing Plan
# ---------------------------------------------------------


class CustomerFinancingPlanSerializer(serializers.Serializer):

    id = serializers.IntegerField()

    code = serializers.CharField()

    name = serializers.CharField()

    fee_percent = serializers.DecimalField(
        max_digits=5,
        decimal_places=2,
    )

    description = serializers.CharField(
        allow_blank=True,
    )

    is_active = serializers.BooleanField()


# ---------------------------------------------------------
# Sale Summary
# ---------------------------------------------------------


class CustomerSaleSerializer(serializers.Serializer):

    id = serializers.IntegerField()

    status = serializers.CharField()

    plan = CustomerFinancingPlanSerializer()

    months = serializers.IntegerField()

    total_amount = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    down_payment = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    principal_amount = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    total_interest = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    total_payout = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    monthly_payment = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    paid_installments = serializers.IntegerField()

    remaining_installments = serializers.IntegerField()

    created_at = serializers.DateTimeField()


# ---------------------------------------------------------
# Installments
# ---------------------------------------------------------


class CustomerInstallmentSerializer(serializers.Serializer):

    month_number = serializers.IntegerField()

    due_date = serializers.DateField()

    amount = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    paid_amount = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    is_paid = serializers.BooleanField()

    paid_at = serializers.DateTimeField(
        allow_null=True,
    )


# ---------------------------------------------------------
# Statistics
# ---------------------------------------------------------


class CustomerFinancialStatisticsSerializer(serializers.Serializer):

    total_installments = serializers.IntegerField()

    paid_count = serializers.IntegerField()

    unpaid_count = serializers.IntegerField()

    overdue_count = serializers.IntegerField()

    total_paid = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    total_unpaid = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    next_installment_date = serializers.DateField(
        allow_null=True,
    )


# ---------------------------------------------------------
# Financial Profile Response
# ---------------------------------------------------------


class CustomerFinancialProfileSerializer(serializers.Serializer):

    customer = CustomerFinancialInfoSerializer()

    credit = CustomerCreditSerializer()

    sale = CustomerSaleSerializer(
        allow_null=True,
    )

    installments = CustomerInstallmentSerializer(
        many=True,
    )

    statistics = CustomerFinancialStatisticsSerializer()
