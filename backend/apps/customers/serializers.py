from rest_framework import serializers
from .models import Customer, CustomerDocument
from apps.sales.models import InstallmentSale


class ShopCustomerCreateSerializer(serializers.ModelSerializer):

    class Meta:
        model = Customer

        fields = [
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
        ]

    def validate_national_id(self, value):

        shop = self.context["shop"]

        if Customer.objects.filter(
            shop=shop,
            national_id=value,
        ).exists():

            raise serializers.ValidationError(
                "این مشتری قبلاً در این فروشگاه ثبت شده است."
            )

        return value


class ShopCustomerListSerializer(serializers.ModelSerializer):

    credit_score = serializers.SerializerMethodField()

    months = serializers.SerializerMethodField()

    paid_installments = serializers.SerializerMethodField()

    installment_status = serializers.SerializerMethodField()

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
            "credit_score",
            "created_at",
            "months",
            "paid_installments",
            "installment_status",
        ]

    def get_credit_score(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.credit_score

        return 0

    def get_latest_sale(self, obj):

        sales = getattr(
            obj,
            "prefetched_installment_sales",
            [],
        )

        return sales[0] if sales else None

    def get_months(self, obj):

        sale = self.get_latest_sale(obj)

        return sale.months if sale else 0

    def get_paid_installments(self, obj):

        sale = self.get_latest_sale(obj)

        return sale.paid_installments if sale else 0

    def get_installment_status(self, obj):

        sale = self.get_latest_sale(obj)

        return sale.status if sale else "none"


class ShopCustomerDetailSerializer(serializers.ModelSerializer):

    credit_score = serializers.SerializerMethodField()

    class Meta:

        model = Customer

        fields = [
            "id",
            "full_name",
            "father_name",
            "national_id",
            "mobile_number",
            "postal_code",
            "address",
            "occupation",
            "workplace_name",
            "workplace_phone",
            "workplace_address",
            "credit_score",
            "created_at",
        ]

    def get_credit_score(self, obj):

        if hasattr(obj, "credit_profile"):
            return obj.credit_profile.credit_score

        return 0


class CustomerDocumentSerializer(serializers.ModelSerializer):

    document_type_display = serializers.CharField(
        source="get_document_type_display",
        read_only=True,
    )

    file_url = serializers.SerializerMethodField()

    class Meta:

        model = CustomerDocument

        fields = [
            "id",
            "document_type",
            "document_type_display",
            "file_url",
            "uploaded_at",
        ]

    def get_file_url(self, obj):

        request = self.context.get("request")

        if not obj.file:
            return None

        url = obj.file.url

        if request:
            return request.build_absolute_uri(url)

        return url
