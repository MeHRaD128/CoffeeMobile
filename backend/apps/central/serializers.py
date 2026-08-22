from rest_framework import serializers
from apps.organizations.models import Shop, ShopFinancingPlan
from apps.central.models import FinancingPlan
from apps.customers.models import (
    Customer,
    CustomerDocument,
)
from apps.sales.models import SaleChecks


class CentralShopListSerializer(serializers.ModelSerializer):
    """
    Serializer سبک برای نمایش لیست فروشگاه‌ها در پنل دفتر مرکزی.
    """

    owner_name = serializers.SerializerMethodField()
    owner_phone = serializers.CharField(
        source="owner.phone_number",
        read_only=True,
    )

    class Meta:
        model = Shop

        fields = [
            "id",
            "name",
            "business_license_number",
            "phone",
            "guild_category",
            "address",
            "account_number",
            "iban",
            "status",
            "owner_name",
            "owner_phone",
            "created_at",
        ]

        read_only_fields = fields

    def get_owner_name(self, obj):
        if not obj.owner:
            return None

        full_name = f"{obj.owner.first_name} {obj.owner.last_name}".strip()

        return full_name or obj.owner.username


class CentralShopDetailSerializer(serializers.ModelSerializer):
    """
    Serializer کامل برای مشاهده جزئیات یک فروشگاه.
    """

    owner_name = serializers.SerializerMethodField()
    owner_phone = serializers.CharField(
        source="owner.phone_number",
        read_only=True,
    )

    reviewed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Shop

        fields = [
            "id",
            "name",
            "business_license_number",
            "phone",
            "guild_category",
            "address",
            "account_number",
            "iban",
            "status",
            "owner_name",
            "owner_phone",
            "reviewed_by_name",
            "reviewed_at",
            "rejection_reason",
            "suspension_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_owner_name(self, obj):
        if not obj.owner:
            return None

        full_name = f"{obj.owner.first_name} {obj.owner.last_name}".strip()

        return full_name or obj.owner.username

    def get_reviewed_by_name(self, obj):
        if not obj.reviewed_by:
            return None

        full_name = (
            f"{obj.reviewed_by.first_name} " f"{obj.reviewed_by.last_name}"
        ).strip()

        return full_name or obj.reviewed_by.username


class CentralCustomerListSerializer(serializers.ModelSerializer):

    shop_name = serializers.CharField(
        source="shop.name",
        read_only=True,
    )

    credit_score = serializers.SerializerMethodField()

    class Meta:
        model = Customer

        fields = [
            "id",
            "full_name",
            "national_id",
            "mobile_number",
            "status",
            "shop_name",
            "credit_score",
            "created_at",
        ]

        read_only_fields = fields

    def get_credit_score(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.credit_score

        return 0


class CentralCustomerDetailSerializer(serializers.ModelSerializer):

    shop_name = serializers.CharField(
        source="shop.name",
        read_only=True,
    )

    credit_score = serializers.SerializerMethodField()

    credit_limit = serializers.SerializerMethodField()

    used_credit = serializers.SerializerMethodField()

    available_credit = serializers.SerializerMethodField()

    reviewed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Customer

        fields = [
            "id",
            "full_name",
            "national_id",
            "father_name",
            "mobile_number",
            "postal_code",
            "address",
            "occupation",
            "workplace_name",
            "workplace_phone",
            "workplace_address",
            "status",
            "shop_name",
            "credit_score",
            "credit_limit",
            "used_credit",
            "available_credit",
            "reviewed_by_name",
            "reviewed_at",
            "rejection_reason",
            "suspension_reason",
            "blocked_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_credit_score(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.credit_score

        return 0

    def get_credit_limit(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.credit_limit

        return 0

    def get_used_credit(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.used_credit

        return 0

    def get_available_credit(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.available_credit()

        return 0

    def get_reviewed_by_name(self, obj):

        if not obj.reviewed_by:
            return None

        full_name = (
            f"{obj.reviewed_by.first_name} " f"{obj.reviewed_by.last_name}"
        ).strip()

        return full_name or obj.reviewed_by.username


class CentralCustomerDocumentSerializer(serializers.ModelSerializer):
    """
    Serializer کامل مدارک مشتری برای پنل دفتر مرکزی.
    """

    document_type_display = serializers.CharField(
        source="get_document_type_display",
        read_only=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    file_url = serializers.SerializerMethodField()

    reviewed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = CustomerDocument

        fields = [
            "id",
            "document_type",
            "document_type_display",
            "file_url",
            "status",
            "status_display",
            "reviewed_by_name",
            "reviewed_at",
            "rejection_reason",
            "uploaded_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_file_url(self, obj):
        request = self.context.get("request")

        if not obj.file:
            return None

        url = obj.file.url

        if request:
            return request.build_absolute_uri(url)

        return url

    def get_reviewed_by_name(self, obj):
        if not obj.reviewed_by:
            return None

        full_name = (
            f"{obj.reviewed_by.first_name} " f"{obj.reviewed_by.last_name}"
        ).strip()

        return full_name or obj.reviewed_by.username


class CustomerDocumentRejectSerializer(serializers.Serializer):
    """
    دلیل رد کردن مدرک مشتری.
    """

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000,
    )


class ShopRejectSerializer(serializers.Serializer):
    """
    Body درخواست رد کردن فروشگاه.
    """

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000,
    )


class ShopSuspendSerializer(serializers.Serializer):
    """
    Body درخواست تعلیق فروشگاه.
    """

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000,
    )


class CustomerRejectSerializer(serializers.Serializer):
    """
    دلیل رد کردن مشتری.
    """

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000,
    )


class CustomerSuspendSerializer(serializers.Serializer):
    """
    دلیل تعلیق مشتری.
    """

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000,
    )


class CustomerBlockSerializer(serializers.Serializer):
    """
    دلیل مسدود کردن مشتری.
    """

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=2000,
    )


class FinancingPlanSerializer(serializers.ModelSerializer):

    class Meta:
        model = FinancingPlan

        fields = [
            "id",
            "code",
            "name",
            "fee_percent",
            "is_active",
            "description",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "code",
            "created_at",
            "updated_at",
        ]

    def validate_fee_percent(self, value):

        if value < 0:
            raise serializers.ValidationError("درصد کارمزد نمی‌تواند منفی باشد.")

        if value > 100:
            raise serializers.ValidationError(
                "درصد کارمزد نمی‌تواند بیشتر از 100 باشد."
            )

        return value


class ShopFinancingPlanSerializer(serializers.ModelSerializer):

    plan_id = serializers.IntegerField(
        source="plan.id",
        read_only=True,
    )

    plan_code = serializers.CharField(
        source="plan.code",
        read_only=True,
    )

    plan_name = serializers.CharField(
        source="plan.name",
        read_only=True,
    )

    fee_percent = serializers.DecimalField(
        source="plan.fee_percent",
        max_digits=5,
        decimal_places=2,
        read_only=True,
    )

    class Meta:
        model = ShopFinancingPlan

        fields = [
            "id",
            "plan_id",
            "plan_code",
            "plan_name",
            "fee_percent",
            "is_active",
            "assigned_by",
            "assigned_at",
        ]

        read_only_fields = [
            "id",
            "plan_id",
            "plan_code",
            "plan_name",
            "fee_percent",
            "assigned_by",
            "assigned_at",
        ]


class CentralShopFinancingPlanCreateSerializer(serializers.Serializer):
    """
    اختصاص یک طرح اقساطی به فروشگاه توسط دفتر مرکزی.
    """

    plan_id = serializers.IntegerField(
        min_value=1,
    )

    is_active = serializers.BooleanField(
        required=False,
        default=True,
    )

    def validate_plan_id(self, value):

        try:
            plan = FinancingPlan.objects.get(
                id=value,
            )
        except FinancingPlan.DoesNotExist:
            raise serializers.ValidationError("طرح اقساطی موردنظر پیدا نشد.")

        if not plan.is_active:
            raise serializers.ValidationError("این طرح در حال حاضر غیرفعال است.")

        return value


class CentralSaleCheckSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="sale.customer.full_name",
        read_only=True,
    )

    shop_name = serializers.CharField(
        source="sale.shop.name",
        read_only=True,
    )

    amount = serializers.SerializerMethodField()

    installment_number = serializers.IntegerField(
        source="installment.month_number",
        read_only=True,
        allow_null=True,
    )

    reviewed_by = serializers.CharField(
        source="reviewed_by.username",
        read_only=True,
        allow_null=True,
    )

    file = serializers.FileField(
        read_only=True,
    )

    class Meta:
        model = SaleChecks
        fields = (
            "id",
            "sale",
            "customer_name",
            "shop_name",
            "check_type",
            "status",
            "check_number",
            "bank_name",
            "amount",
            "installment_number",
            "uploaded_at",
            "reviewed_at",
            "reviewed_by",
            "rejection_reason",
            "file",
        )

    def get_amount(self, obj):
        if obj.installment:
            return obj.installment.amount
        return None


class SaleCheckRejectSerializer(serializers.Serializer):

    reason = serializers.CharField(
        max_length=500,
        required=True,
    )
