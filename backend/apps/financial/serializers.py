from rest_framework import serializers

from apps.customers.models import Customer
from apps.sales.models import (
    InstallmentSale,
    InstallmentSaleItem,
    SaleChecks,
    GuaranteeChecks,
)
from apps.installments.models import Installment
from apps.payments.models import Payment
from apps.billing.models import Invoice, InvoiceItem
from apps.financial.models import (
    Contract,
    ShopBankAccount,
    ShopFinancialTransaction,
    SaleDelivery,
)


class FinancialCustomerSerializer(serializers.ModelSerializer):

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
            "created_at",
            "updated_at",
        ]


class FinancialCreditProfileSerializer(serializers.Serializer):

    credit_score = serializers.IntegerField()
    credit_limit = serializers.DecimalField(
        max_digits=15,
        decimal_places=0,
    )
    used_credit = serializers.DecimalField(
        max_digits=15,
        decimal_places=0,
    )
    available_credit = serializers.DecimalField(
        max_digits=15,
        decimal_places=0,
    )
    status = serializers.CharField()
    checked_at = serializers.DateTimeField()


class FinancialInstallmentSerializer(serializers.ModelSerializer):

    remaining_amount = serializers.SerializerMethodField()

    class Meta:
        model = Installment
        fields = [
            "id",
            "month_number",
            "due_date",
            "amount",
            "paid_amount",
            "remaining_amount",
            "is_paid",
            "paid_at",
            "created_at",
        ]

    def get_remaining_amount(self, obj):
        return max(
            obj.amount - obj.paid_amount,
            0,
        )


class FinancialPaymentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Payment
        fields = [
            "id",
            "installment",
            "invoice",
            "amount",
            "payment_method",
            "description",
            "status",
            "transaction_id",
            "paid_by",
            "paid_at",
            "created_at",
        ]


class FinancialSaleCheckSerializer(serializers.ModelSerializer):

    class Meta:
        model = SaleChecks
        fields = [
            "id",
            "check_type",
            "installment",
            "installment_number",
            "check_number",
            "bank_name",
            "file",
            "status",
            "reviewed_by",
            "reviewed_at",
            "rejection_reason",
            "uploaded_at",
            "updated_at",
        ]


class FinancialGuaranteeCheckSerializer(serializers.ModelSerializer):

    class Meta:
        model = GuaranteeChecks
        fields = [
            "id",
            "check_number",
            "bank_name",
            "file",
            "status",
            "reviewed_by",
            "reviewed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]


class FinancialSaleItemSerializer(serializers.ModelSerializer):

    total_price = serializers.SerializerMethodField()

    class Meta:
        model = InstallmentSaleItem
        fields = [
            "id",
            "product",
            "device_name",
            "device_type",
            "device_count",
            "device_unit_price",
            "total_price",
            "created_at",
        ]

    def get_total_price(self, obj):
        return obj.total_price


class FinancialSaleSerializer(serializers.ModelSerializer):

    items = FinancialSaleItemSerializer(
        many=True,
        read_only=True,
    )

    installments = FinancialInstallmentSerializer(
        many=True,
        read_only=True,
    )

    checks = FinancialSaleCheckSerializer(
        many=True,
        read_only=True,
    )

    guarantee_checks = FinancialGuaranteeCheckSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = InstallmentSale
        fields = [
            "id",
            "shop",
            "customer",
            "created_by",
            "plan",
            "total_amount",
            "down_payment",
            "principal_amount",
            "interest_rate",
            "total_interest",
            "total_payout",
            "months",
            "monthly_payment",
            "paid_installments",
            "status",
            "identity_verified",
            "credit_score",
            "checks_complete",
            "check_status",
            "items",
            "installments",
            "checks",
            "guarantee_checks",
            "created_at",
            "updated_at",
        ]


class FinancialInvoiceItemSerializer(serializers.ModelSerializer):

    total_price = serializers.SerializerMethodField()

    class Meta:
        model = InvoiceItem
        fields = [
            "id",
            "product",
            "quantity",
            "unit_price",
            "total_price",
            "created_at",
        ]

    def get_total_price(self, obj):
        return obj.total_price


class FinancialInvoiceSerializer(serializers.ModelSerializer):

    items = FinancialInvoiceItemSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Invoice
        fields = [
            "id",
            "invoice_number",
            "sale",
            "shop",
            "customer",
            "total_amount",
            "status",
            "issued_at",
            "paid_at",
            "created_at",
            "items",
        ]


class FinancialContractSerializer(serializers.ModelSerializer):

    shop = serializers.SerializerMethodField()
    customer = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()
    product_items = serializers.SerializerMethodField()

    class Meta:
        model = Contract

        fields = [
            "id",
            "sale",
            "contract_number",
            "status",
            "is_active",
            "shop",
            "customer",
            "total_amount",
            "product_items",
            "contract_data",
            "approved_by",
            "approved_at",
            "issued_by",
            "issued_at",
            "cancelled_by",
            "cancelled_at",
            "cancellation_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "contract_number",
            "status",
            "contract_data",
            "approved_by",
            "approved_at",
            "issued_by",
            "issued_at",
            "cancelled_by",
            "cancelled_at",
            "created_at",
            "updated_at",
        ]

    def get_shop(self, obj):
        return obj.contract_data.get("shop")

    def get_customer(self, obj):
        return obj.contract_data.get("customer")

    def get_total_amount(self, obj):
        return obj.contract_data.get("sale", {}).get("total_amount")

    def get_product_items(self, obj):
        return obj.contract_data.get("products", [])


class ShopFinancialContractListSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source="sale.customer.full_name",
        read_only=True,
    )

    customer_national_id = serializers.CharField(
        source="sale.customer.national_id",
        read_only=True,
    )

    total_amount = serializers.DecimalField(
        source="sale.total_amount",
        max_digits=18,
        decimal_places=0,
        read_only=True,
    )

    class Meta:
        model = Contract

        fields = [
            "id",
            "contract_number",
            "status",
            "is_active",
            "customer_name",
            "customer_national_id",
            "total_amount",
            "approved_at",
            "issued_at",
            "cancelled_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields


class FinancialShopBankAccountSerializer(serializers.ModelSerializer):

    class Meta:
        model = ShopBankAccount
        fields = [
            "id",
            "shop",
            "bank_name",
            "account_holder",
            "account_number",
            "iban",
            "account_type",
            "is_default",
            "is_active",
            "created_at",
            "updated_at",
        ]


class FinancialShopTransactionSerializer(serializers.ModelSerializer):

    class Meta:
        model = ShopFinancialTransaction
        fields = [
            "id",
            "shop",
            "invoice",
            "bank_account",
            "transaction_type",
            "status",
            "amount",
            "transaction_date",
            "tracking_number",
            "description",
            "created_by",
            "created_at",
            "updated_at",
        ]


class FinancialShopSettlementUserSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    full_name = serializers.SerializerMethodField()

    def get_full_name(self, obj):
        full_name = f"{obj.first_name} {obj.last_name}".strip()

        return full_name or obj.username


class FinancialShopSettlementBankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShopBankAccount
        fields = [
            "id",
            "bank_name",
            "account_holder",
            "account_number",
            "iban",
            "account_type",
        ]


class FinancialShopSettlementSerializer(serializers.ModelSerializer):
    invoice_number = serializers.CharField(
        source="invoice.invoice_number",
        read_only=True,
        allow_null=True,
    )

    invoice_amount = serializers.DecimalField(
        source="invoice.total_amount",
        max_digits=18,
        decimal_places=0,
        read_only=True,
        allow_null=True,
    )

    bank_account_details = serializers.SerializerMethodField()

    created_by_details = serializers.SerializerMethodField()

    shop_name = serializers.CharField(
        source="shop.name",
        read_only=True,
    )

    class Meta:
        model = ShopFinancialTransaction

        fields = [
            "id",
            "shop",
            "shop_name",
            "invoice",
            "invoice_number",
            "invoice_amount",
            "bank_account",
            "bank_account_details",
            "transaction_type",
            "status",
            "amount",
            "transaction_date",
            "tracking_number",
            "description",
            "created_by",
            "created_by_details",
            "created_at",
            "updated_at",
        ]

    def get_bank_account_details(self, obj):
        if not obj.bank_account:
            return None

        return FinancialShopSettlementBankAccountSerializer(obj.bank_account).data

    def get_created_by_details(self, obj):
        if not obj.created_by:
            return None

        return FinancialShopSettlementUserSerializer(obj.created_by).data


class FinancialSaleDeliverySerializer(serializers.ModelSerializer):

    sale_id = serializers.IntegerField(
        source="sale.id",
        read_only=True,
    )

    shop_id = serializers.IntegerField(
        source="sale.shop.id",
        read_only=True,
    )

    shop_name = serializers.CharField(
        source="sale.shop.name",
        read_only=True,
    )

    customer_id = serializers.IntegerField(
        source="sale.customer.id",
        read_only=True,
    )

    customer_name = serializers.CharField(
        source="sale.customer.full_name",
        read_only=True,
    )

    sale_amount = serializers.DecimalField(
        source="sale.total_amount",
        max_digits=18,
        decimal_places=0,
        read_only=True,
    )

    delivered_by_id = serializers.IntegerField(
        source="delivered_by.id",
        read_only=True,
        allow_null=True,
    )

    reviewed_by_id = serializers.IntegerField(
        source="reviewed_by.id",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = SaleDelivery

        fields = [
            "id",
            "sale_id",
            "shop_id",
            "shop_name",
            "customer_id",
            "customer_name",
            "sale_amount",
            "status",
            "delivered_at",
            "delivered_by_id",
            "description",
            "reviewed_by_id",
            "reviewed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "sale_id",
            "shop_id",
            "shop_name",
            "customer_id",
            "customer_name",
            "sale_amount",
            "status",
            "delivered_by_id",
            "reviewed_by_id",
            "reviewed_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]


class FinancialCustomerDetailSerializer(serializers.Serializer):

    customer = FinancialCustomerSerializer()

    credit = serializers.DictField()

    sales = FinancialSaleSerializer(
        many=True,
    )

    invoices = FinancialInvoiceSerializer(
        many=True,
    )

    financial_summary = serializers.DictField()

    contract = FinancialContractSerializer(
        allow_null=True,
    )


class FinancialShopSettlementTransactionSerializer(serializers.ModelSerializer):

    class Meta:
        model = ShopFinancialTransaction
        fields = [
            "id",
            "invoice",
            "shop",
            "bank_account",
            "transaction_type",
            "status",
            "amount",
            "transaction_date",
            "tracking_number",
            "description",
            "created_by",
            "created_at",
            "updated_at",
        ]


class FinancialInvoiceSettlementSerializer(serializers.ModelSerializer):

    settlement_status = serializers.SerializerMethodField()
    paid_amount = serializers.SerializerMethodField()
    remaining_amount = serializers.SerializerMethodField()
    transactions = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = [
            "id",
            "invoice_number",
            "sale",
            "shop",
            "customer",
            "total_amount",
            "status",
            "issued_at",
            "paid_at",
            "created_at",
            "settlement_status",
            "paid_amount",
            "remaining_amount",
            "transactions",
        ]

    def _get_settlement_data(self, obj):
        from .services import FinancialShopSettlementService

        return FinancialShopSettlementService.get_invoice_settlement_status(
            obj,
        )

    def get_settlement_status(self, obj):
        return self._get_settlement_data(obj)["status"]

    def get_paid_amount(self, obj):
        return self._get_settlement_data(obj)["paid_amount"]

    def get_remaining_amount(self, obj):
        return self._get_settlement_data(obj)["remaining_amount"]

    def get_transactions(self, obj):
        transactions = self._get_settlement_data(obj)["transactions"]

        return FinancialShopSettlementTransactionSerializer(
            transactions,
            many=True,
        ).data
