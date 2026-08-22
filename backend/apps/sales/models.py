from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator

# Create your models here.


class InstallmentSale(models.Model):

    class Status(models.TextChoices):
        DRAFT = "draft", "پیش‌نویس"
        ACTIVE = "active", "فعال"
        COMPLETED = "completed", "تکمیل شده"
        CANCELLED = "cancelled", "لغو شده"

    shop = models.ForeignKey(
        "organizations.Shop",
        on_delete=models.PROTECT,
        related_name="installment_sales",
    )

    customer = models.ForeignKey(
        "customers.Customer",
        on_delete=models.PROTECT,
        related_name="installment_sales",
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_installment_sales",
    )

    plan = models.ForeignKey(
        "central.FinancingPlan",
        on_delete=models.PROTECT,
        related_name="sales",
    )

    total_amount = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    down_payment = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    principal_amount = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    interest_rate = models.DecimalField(
        max_digits=5,
        decimal_places=2,
    )

    total_interest = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    total_payout = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    months = models.PositiveIntegerField()

    monthly_payment = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    paid_installments = models.PositiveIntegerField(
        default=0,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE,
    )

    identity_verified = models.BooleanField(
        default=False,
    )

    credit_score = models.CharField(
        max_length=20,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class DeliveryStatus(models.TextChoices):
        PENDING = "PENDING", "در انتظار تحویل"
        DELIVERED = "DELIVERED", "تحویل شده"
        CANCELLED = "CANCELLED", "لغو شده"

    delivery_status = models.CharField(
        max_length=20,
        choices=DeliveryStatus.choices,
        default=DeliveryStatus.PENDING,
    )

    delivered_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    delivered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="delivered_installment_sales",
    )

    delivery_note = models.TextField(
        blank=True,
    )

    def __str__(self):
        return f"{self.customer.full_name} - Sale #{self.pk}"

    @property
    def checks_complete(self):

        installments_count = self.installments.count()  # type: ignore

        approved_installment_checks_count = self.checks.filter(  # type: ignore
            check_type=SaleChecks.ChecksType.INSTALLMENT,
            installment__isnull=False,
            status=SaleChecks.Status.APPROVED,
        ).count()

        approved_guarantee_exists = self.checks.filter(  # type: ignore
            check_type=SaleChecks.ChecksType.GUARANTEE,
            status=SaleChecks.Status.APPROVED,
        ).exists()

        return (
            approved_installment_checks_count == installments_count
            and approved_guarantee_exists
        )

    @property
    def check_status(self):

        checks = self.checks.all()  # type: ignore

        if not checks.exists():
            return "NOT_SUBMITTED"

        if checks.filter(
            status=SaleChecks.Status.REJECTED,
        ).exists():
            return "REJECTED"

        if checks.filter(
            status=SaleChecks.Status.PENDING,
        ).exists():
            return "PENDING"

        installment_count = self.installments.count()  # type: ignore

        installment_checks_count = self.checks.filter(  # type: ignore
            check_type=SaleChecks.ChecksType.INSTALLMENT,
            installment__isnull=False,
            status=SaleChecks.Status.APPROVED,
        ).count()

        guarantee_exists = self.checks.filter(  # type: ignore
            check_type=SaleChecks.ChecksType.GUARANTEE,
            status=SaleChecks.Status.APPROVED,
        ).exists()

        if installment_checks_count == installment_count and guarantee_exists:
            return "APPROVED"

        return "INCOMPLETE"


class InstallmentSaleItem(models.Model):

    sale = models.ForeignKey(
        InstallmentSale,
        on_delete=models.CASCADE,
        related_name="items",
    )

    product = models.ForeignKey(
        "catalog.Product",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="installment_sale_items",
    )

    device_name = models.CharField(
        max_length=255,
    )

    device_type = models.CharField(
        max_length=100,
        blank=True,
    )

    device_count = models.PositiveIntegerField(
        default=1,
    )

    device_unit_price = models.DecimalField(
        max_digits=18,
        decimal_places=0,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    @property
    def total_price(self):
        return self.device_count * self.device_unit_price

    def __str__(self):
        return self.device_name


class SaleRequest(models.Model):

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("UNDER_REVIEW", "Under Review"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
        ("COMPLETED", "Completed"),
        ("CANCELLED", "Cancelled"),
    ]

    shop = models.ForeignKey(
        "organizations.Shop", on_delete=models.PROTECT, related_name="sales"
    )

    customer = models.ForeignKey(
        "customers.Customer", on_delete=models.PROTECT, related_name="sales"
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="created_sales"
    )

    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="PENDING")

    total_amount = models.DecimalField(
        max_digits=15, decimal_places=0, default=0  # type: ignore
    )

    sale_number = models.CharField(max_length=50, unique=True, null=True, blank=True)

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="approved_sales",
    )

    approved_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Sale #{self.pk}"


class SaleItem(models.Model):

    sale = models.ForeignKey(
        SaleRequest, on_delete=models.CASCADE, related_name="items"
    )

    product = models.ForeignKey("catalog.Product", on_delete=models.PROTECT)

    quantity = models.PositiveIntegerField(default=1)

    unit_price = models.DecimalField(max_digits=15, decimal_places=0)

    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def total_price(self):
        return self.quantity * self.unit_price


class SaleChecks(models.Model):

    class ChecksType(models.TextChoices):
        INSTALLMENT = "INSTALLMENT", "چک قسط"
        GUARANTEE = "GUARANTEE", "چک ضمانت"

    class Status(models.TextChoices):
        PENDING = "PENDING", "در انتظار بررسی"
        APPROVED = "APPROVED", "تأیید شده"
        REJECTED = "REJECTED", "رد شده"

    sale = models.ForeignKey(
        InstallmentSale,
        on_delete=models.CASCADE,
        related_name="checks",
    )

    check_type = models.CharField(
        max_length=20,
        choices=ChecksType.choices,
    )

    installment = models.ForeignKey(
        "installments.Installment",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="checks",
    )

    installment_number = models.PositiveIntegerField(
        null=True,
        blank=True,
        validators=[
            MinValueValidator(1),
        ],
    )

    check_number = models.CharField(
        max_length=50,
    )

    bank_name = models.CharField(
        max_length=100,
    )

    file = models.FileField(
        upload_to="sales/checks/%Y/%m/",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_sale_checks",
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["sale", "installment"],
                condition=models.Q(installment__isnull=False),
                name="unique_check_per_sale_installment",
            ),
        ]

    def __str__(self):
        return f"{self.sale_id} - {self.check_type}"  # type: ignore


class GuaranteeChecks(models.Model):

    class Status(models.TextChoices):
        PENDING = (
            "PENDING",
            "در انتظار بررسی",
        )

        APPROVED = (
            "APPROVED",
            "تأیید شده",
        )

        REJECTED = (
            "REJECTED",
            "رد شده",
        )

    sale = models.ForeignKey(
        InstallmentSale,
        on_delete=models.CASCADE,
        related_name="guarantee_checks",
    )

    check_number = models.CharField(
        max_length=50,
    )

    bank_name = models.CharField(
        max_length=100,
    )

    check_date = models.DateField(
        null=True,
        blank=True,
    )

    amount = models.DecimalField(
        max_digits=18,
        decimal_places=0,
        null=True,
        blank=True,
    )

    file = models.FileField(
        upload_to="sales/guarantee-checks/%Y/%m/",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_guarantee_checks",
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.sale.customer.full_name} - Guarantee Check #{self.pk}"


class SaleGuarantor(models.Model):

    sale = models.OneToOneField(
        InstallmentSale,
        on_delete=models.CASCADE,
        related_name="guarantor",
    )

    full_name = models.CharField(
        max_length=255,
    )

    father_name = models.CharField(
        max_length=100,
        blank=True,
    )

    national_id = models.CharField(
        max_length=10,
    )

    mobile_number = models.CharField(
        max_length=15,
    )

    address = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.full_name} - {self.national_id}"
