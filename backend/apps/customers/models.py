from django.db import models
from django.conf import settings

# Create your models here.


class Customer(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "در انتظار بررسی"
        DOCUMENT_REVIEW = "DOCUMENT_REVIEW", "در انتظار بررسی مدارک"
        CREDIT_REVIEW = "CREDIT_REVIEW", "در انتظار بررسی اعتبار"
        APPROVED = "APPROVED", "تأیید شده"
        REJECTED = "REJECTED", "رد شده"
        SUSPENDED = "SUSPENDED", "معلق"
        BLOCKED = "BLOCKED", "مسدود"

    shop = models.ForeignKey(
        "organizations.Shop",
        on_delete=models.PROTECT,
        related_name="customers",
    )

    full_name = models.CharField(
        max_length=255,
    )

    national_id = models.CharField(
        max_length=10,
    )

    father_name = models.CharField(
        max_length=100,
        blank=True,
    )

    mobile_number = models.CharField(
        max_length=15,
    )

    postal_code = models.CharField(
        max_length=10,
        blank=True,
    )

    address = models.TextField(
        blank=True,
    )

    occupation = models.CharField(
        max_length=150,
        blank=True,
    )

    workplace_name = models.CharField(
        max_length=255,
        blank=True,
    )

    workplace_phone = models.CharField(
        max_length=30,
        blank=True,
    )

    workplace_address = models.TextField(
        blank=True,
    )

    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.PENDING,
    )

    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_customers",
    )

    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    rejection_reason = models.TextField(
        blank=True,
    )

    suspension_reason = models.TextField(
        blank=True,
    )

    blocked_reason = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:

        constraints = [
            models.UniqueConstraint(
                fields=[
                    "shop",
                    "national_id",
                ],
                name="unique_customer_national_id_per_shop",
            )
        ]

    def __str__(self):

        return f"{self.full_name} - {self.national_id}"


class CustomerDocument(models.Model):

    class DocumentType(models.TextChoices):

        NATIONAL_ID_FRONT = (
            "national_id_front",
            "روی کارت ملی",
        )

        NATIONAL_ID_BACK = (
            "national_id_back",
            "پشت کارت ملی",
        )

        BIRTH_CERTIFICATE = (
            "birth_certificate",
            "شناسنامه",
        )

        PAY_STUB = (
            "pay_stub",
            "فیش حقوقی",
        )

        CHECK_CREDIT_VALIDATION = (
            "check_credit_validation",
            "اعتبارسنجی چک",
        )

        BETA_VALIDATION = (
            "beta_validation",
            "اعتبارسنجی سامانه بتا",
        )

        GOLD_APPRAISAL = (
            "gold_appraisal",
            "قبض کارشناسی طلا",
        )

        PHYSICAL_GOLD = (
            "physical_gold",
            "عکس طلای فیزیکی",
        )

    class Status(models.TextChoices):

        PENDING = "PENDING", "در انتظار بررسی"

        APPROVED = "APPROVED", "تأیید شده"

        REJECTED = "REJECTED", "رد شده"

    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name="documents",
    )

    document_type = models.CharField(
        max_length=50,
        choices=DocumentType.choices,
    )

    file = models.FileField(
        upload_to="customers/documents/%Y/%m/",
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
        related_name="reviewed_customer_documents",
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

    def __str__(self):

        return f"{self.customer.full_name} - {self.document_type}"


class CreditProfile(models.Model):

    class Status(models.TextChoices):

        PENDING = "PENDING", "در انتظار بررسی"

        APPROVED = "APPROVED", "تأیید شده"

        REJECTED = "REJECTED", "رد شده"

    customer = models.OneToOneField(
        Customer,
        on_delete=models.CASCADE,
        related_name="credit_profile",
    )

    credit_score = models.IntegerField(
        default=0,
    )

    credit_limit = models.DecimalField(
        max_digits=15,
        decimal_places=0,
        default=0,  # type: ignore
    )

    used_credit = models.DecimalField(
        max_digits=15,
        decimal_places=0,
        default=0,  # type: ignore
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    checked_at = models.DateTimeField(
        auto_now=True,
    )

    def available_credit(self):

        return self.credit_limit - self.used_credit

    def __str__(self):

        return self.customer.full_name
