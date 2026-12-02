from django.db import models
from django.conf import settings

# Create your models here.


class ShopBankAccount(models.Model):

    class AccountType(models.TextChoices):
        CURRENT = "CURRENT", "حساب جاری"
        SAVINGS = "SAVINGS", "حساب پس‌انداز"
        OTHER = "OTHER", "سایر"

    shop = models.ForeignKey(
        "organizations.Shop",
        on_delete=models.PROTECT,
        related_name="bank_accounts",
    )

    bank_name = models.CharField(
        max_length=100,
    )

    account_holder = models.CharField(
        max_length=255,
    )

    account_number = models.CharField(
        max_length=50,
    )

    iban = models.CharField(
        max_length=34,
    )

    account_type = models.CharField(
        max_length=20,
        choices=AccountType.choices,
        default=AccountType.CURRENT,
    )

    is_default = models.BooleanField(
        default=False,
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.shop.name} - {self.iban}"


class ShopFinancialTransaction(models.Model):

    class TransactionType(models.TextChoices):
        PAYMENT = "PAYMENT", "واریز به فروشگاه"
        REFUND = "REFUND", "بازگشت وجه"
        ADJUSTMENT = "ADJUSTMENT", "اصلاح حساب"

    class Status(models.TextChoices):
        PENDING = "PENDING", "در انتظار"
        PROCESSING = "PROCESSING", "در حال پردازش"
        PAID = "PAID", "پرداخت شده"
        FAILED = "FAILED", "ناموفق"
        CANCELLED = "CANCELLED", "لغو شده"

    shop = models.ForeignKey(
        "organizations.Shop",
        on_delete=models.PROTECT,
        related_name="financial_transactions",
    )

    bank_account = models.ForeignKey(
        ShopBankAccount,
        on_delete=models.PROTECT,
        related_name="transactions",
        null=True,
        blank=True,
    )

    invoice = models.ForeignKey(
        "billing.Invoice",
        on_delete=models.PROTECT,
        related_name="shop_financial_transactions",
        null=True,
        blank=True,
    )

    sale = models.ForeignKey(
        "sales.InstallmentSale",
        on_delete=models.PROTECT,
        related_name="shop_financial_transactions",
        null=True,
        blank=True,
    )

    transaction_type = models.CharField(
        max_length=20,
        choices=TransactionType.choices,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    amount = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    transaction_date = models.DateTimeField()

    tracking_number = models.CharField(
        max_length=100,
        blank=True,
    )

    description = models.TextField(
        blank=True,
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_shop_financial_transactions",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.shop.name} - {self.amount}"


class ContractNumberSequence(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True,
        default="SALE_CONTRACT",
    )

    next_number = models.PositiveBigIntegerField(
        default=908,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.name}: {self.next_number}"


class Contract(models.Model):

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "پیش‌نویس"
        APPROVED = "APPROVED", "تأیید مالی شده"
        ISSUED = "ISSUED", "صادر شده"
        CANCELLED = "CANCELLED", "لغو شده"

    sale = models.OneToOneField(
        "sales.InstallmentSale",
        on_delete=models.PROTECT,
        related_name="contract",
    )

    contract_number = models.PositiveBigIntegerField(
        unique=True,
        null=True,
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
    )

    is_active = models.BooleanField(
        default=True,
    )

    contract_data = models.JSONField(
        default=dict,
    )

    pdf_file = models.FileField(
        upload_to="financial/contracts/%Y/%m/",
        null=True,
        blank=True,
    )

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="approved_financial_contracts",
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    issued_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="issued_financial_contracts",
    )

    issued_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    cancelled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="cancelled_financial_contracts",
    )

    cancelled_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    cancellation_reason = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"Contract #{self.contract_number}"


class SaleDelivery(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "در انتظار بررسی"
        APPROVED = "APPROVED", "تأیید شده"
        REJECTED = "REJECTED", "رد شده"
        CANCELLED = "CANCELLED", "لغو شده"

    sale = models.OneToOneField(
        "sales.InstallmentSale",
        on_delete=models.PROTECT,
        related_name="delivery",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    delivered_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    delivered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="delivered_sales",
    )

    description = models.TextField(
        blank=True,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="reviewed_sale_deliveries",
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"Delivery - Sale #{self.sale_id}"  # type: ignore
