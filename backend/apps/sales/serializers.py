import json
from datetime import date
from decimal import Decimal

from dateutil.relativedelta import relativedelta
from django.utils import timezone
from django.db import transaction
from rest_framework import serializers

from apps.central.models import FinancingPlan
from apps.customers.models import Customer, CustomerDocument
from apps.installments.models import Installment
from apps.organizations.models import Shop, ShopFinancingPlan
from apps.catalog.models import Product
from apps.billing.models import Invoice, InvoiceItem

from .models import InstallmentSale, InstallmentSaleItem, SaleChecks, GuaranteeChecks


class InstallmentSaleItemCreateSerializer(serializers.Serializer):

    product_id = serializers.IntegerField(
        required=False,
        allow_null=True,
        min_value=1,
    )

    device_name = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=255,
    )

    device_type = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=100,
    )

    device_count = serializers.IntegerField(
        min_value=1,
    )

    device_unit_price = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
        min_value=Decimal("0"),
    )

    def validate(self, attrs):

        product_id = attrs.get("product_id")

        # -----------------------------
        # محصول موجود در کاتالوگ
        # -----------------------------

        if product_id is not None:

            try:
                product = Product.objects.get(
                    id=product_id,
                    status="ACTIVE",
                )
            except Product.DoesNotExist:
                raise serializers.ValidationError(
                    {
                        "product_id": (
                            "محصول انتخاب‌شده وجود ندارد " "یا در حال حاضر فعال نیست."
                        )
                    }
                )

            attrs["product"] = product

            # اگر نام از فرانت ارسال نشده باشد،
            # نام محصول کاتالوگ را استفاده می‌کنیم.
            if not attrs.get("device_name"):
                attrs["device_name"] = product.name

            return attrs

        # -----------------------------
        # سایر / محصول خارج از کاتالوگ
        # -----------------------------

        if not attrs.get("device_name"):
            raise serializers.ValidationError(
                {
                    "device_name": (
                        "برای محصولی که در کاتالوگ وجود ندارد، "
                        "نام دستگاه الزامی است."
                    )
                }
            )

        if not attrs.get("device_type"):
            raise serializers.ValidationError(
                {"device_type": ("برای محصول «سایر»، نوع دستگاه الزامی است.")}
            )

        attrs["product"] = None

        return attrs


class InstallmentSaleCreateSerializer(serializers.Serializer):

    # -----------------------------
    # مشتری
    # -----------------------------

    full_name = serializers.CharField()
    national_id = serializers.CharField(max_length=10)

    father_name = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    mobile_number = serializers.CharField()

    postal_code = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    address = serializers.CharField()

    occupation = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    workplace_name = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    workplace_phone = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    workplace_address = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    # -----------------------------
    # مدارک
    # -----------------------------

    national_id_front = serializers.FileField(
        required=False,
        allow_null=True,
    )

    national_id_back = serializers.FileField(
        required=False,
        allow_null=True,
    )

    pay_stub = serializers.FileField(
        required=False,
        allow_null=True,
    )

    birth_certificate = serializers.FileField(
        required=False,
        allow_null=True,
    )

    check_credit_validation = serializers.FileField(
        required=False,
        allow_null=True,
    )

    beta_validation = serializers.FileField(
        required=False,
        allow_null=True,
    )

    gold_appraisal = serializers.FileField(
        required=False,
        allow_null=True,
    )

    physical_gold = serializers.FileField(
        required=False,
        allow_null=True,
    )

    # -----------------------------
    # فروش
    # -----------------------------

    items = serializers.JSONField(
        required=True,
    )

    plan_id = serializers.IntegerField(
        min_value=1,
    )

    down_payment = serializers.DecimalField(
        max_digits=18,
        decimal_places=0,
        min_value=Decimal("0"),
    )

    months = serializers.IntegerField(
        min_value=1,
    )

    identity_verified = serializers.BooleanField(
        default=False,
    )

    credit_score = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    # -----------------------------
    # اعتبارسنجی
    # -----------------------------

    def validate(self, attrs):

        raw_items = attrs.get("items")

        # -----------------------------
        # تبدیل JSON string به list
        # -----------------------------

        if isinstance(raw_items, str):
            try:
                raw_items = json.loads(raw_items)
            except json.JSONDecodeError:
                raise serializers.ValidationError(
                    {"items": "ساختار محصولات ارسال‌شده JSON معتبر نیست."}
                )

        if not isinstance(raw_items, list):
            raise serializers.ValidationError(
                {"items": "محصولات باید به صورت لیست ارسال شوند."}
            )

        if not raw_items:
            raise serializers.ValidationError(
                {"items": "حداقل یک محصول باید برای فروش ثبت شود."}
            )

        # -----------------------------
        # اعتبارسنجی آیتم‌ها
        # -----------------------------

        item_serializer = InstallmentSaleItemCreateSerializer(
            data=raw_items,
            many=True,
        )

        item_serializer.is_valid(raise_exception=True)

        items = item_serializer.validated_data

        attrs["items"] = items

        # -----------------------------
        # مبلغ کل
        # -----------------------------

        down_payment = attrs["down_payment"]

        total_amount = sum(
            item["device_count"] * item["device_unit_price"]
            for item in items  # type: ignore
        )

        if total_amount <= 0:
            raise serializers.ValidationError(
                {"items": "مبلغ کل محصولات باید بیشتر از صفر باشد."}
            )

        if down_payment > total_amount:
            raise serializers.ValidationError(
                {
                    "down_payment": (
                        "مبلغ پیش‌پرداخت نمی‌تواند " "بیشتر از مبلغ کل فروش باشد."
                    )
                }
            )

        if down_payment == total_amount:
            raise serializers.ValidationError(
                {
                    "down_payment": (
                        "برای فروش اقساطی باید مبلغی " "برای اقساط باقی بماند."
                    )
                }
            )

        if attrs["months"] <= 0:
            raise serializers.ValidationError(
                {"months": "تعداد اقساط باید بیشتر از صفر باشد."}
            )

        attrs["total_amount"] = total_amount

        return attrs

    # -----------------------------
    # ایجاد پرونده فروش
    # -----------------------------

    @transaction.atomic
    def create(self, validated_data):

        request = self.context["request"]

        # -----------------------------
        # 1. پیدا کردن فروشگاه تایید شده
        # -----------------------------

        shop = Shop.objects.filter(
            owner=request.user,
            status=Shop.Status.APPROVED,
        ).first()

        if not shop:

            raise serializers.ValidationError(
                {"shop": "برای این کاربر فروشگاه تاییدشده‌ای پیدا نشد."}
            )

        # -----------------------------
        # 2. پیدا کردن طرح تامین مالی
        # -----------------------------

        plan_id = validated_data["plan_id"]

        try:

            shop_plan = ShopFinancingPlan.objects.select_related("plan").get(
                shop=shop,
                plan_id=plan_id,
                is_active=True,
                plan__is_active=True,
            )

        except ShopFinancingPlan.DoesNotExist:

            raise serializers.ValidationError(
                {"plan_id": ("این طرح برای فروشگاه شما فعال نیست " "یا وجود ندارد.")}
            )

        plan = shop_plan.plan

        interest_rate = plan.fee_percent

        # -----------------------------
        # 3. پیدا کردن یا ایجاد مشتری
        # -----------------------------

        customer = Customer.objects.filter(
            shop=shop,
            national_id=validated_data["national_id"],
        ).first()

        if not customer:

            customer = Customer.objects.create(
                shop=shop,
                full_name=validated_data["full_name"],
                national_id=validated_data["national_id"],
                father_name=validated_data.get(
                    "father_name",
                    "",
                ),
                mobile_number=validated_data["mobile_number"],
                postal_code=validated_data.get(
                    "postal_code",
                    "",
                ),
                address=validated_data["address"],
                occupation=validated_data.get(
                    "occupation",
                    "",
                ),
                workplace_name=validated_data.get(
                    "workplace_name",
                    "",
                ),
                workplace_phone=validated_data.get(
                    "workplace_phone",
                    "",
                ),
                workplace_address=validated_data.get(
                    "workplace_address",
                    "",
                ),
            )

        # -----------------------------
        # 4. ذخیره مدارک مشتری
        # -----------------------------

        documents = {
            "national_id_front": CustomerDocument.DocumentType.NATIONAL_ID_FRONT,
            "national_id_back": CustomerDocument.DocumentType.NATIONAL_ID_BACK,
            "pay_stub": CustomerDocument.DocumentType.PAY_STUB,
            "birth_certificate": CustomerDocument.DocumentType.BIRTH_CERTIFICATE,
            "check_credit_validation": (
                CustomerDocument.DocumentType.CHECK_CREDIT_VALIDATION
            ),
            "beta_validation": (CustomerDocument.DocumentType.BETA_VALIDATION),
            "gold_appraisal": (CustomerDocument.DocumentType.GOLD_APPRAISAL),
            "physical_gold": (CustomerDocument.DocumentType.PHYSICAL_GOLD),
        }

        for field_name, document_type in documents.items():

            uploaded_file = validated_data.get(field_name)

            if uploaded_file:

                CustomerDocument.objects.update_or_create(
                    customer=customer,
                    document_type=document_type,
                    defaults={
                        "file": uploaded_file,
                    },
                )

        # -----------------------------
        # 5. محاسبه مبالغ فروش
        # -----------------------------

        total_amount = validated_data["total_amount"]
        down_payment = validated_data["down_payment"]
        months = validated_data["months"]

        principal_amount = total_amount - down_payment

        total_interest = principal_amount * (interest_rate / Decimal("100")) * months

        total_payout = principal_amount + total_interest

        monthly_payment = (total_payout / Decimal(months)).quantize(Decimal("1"))

        # -----------------------------
        # 6. ایجاد فروش اقساطی
        # -----------------------------

        sale = InstallmentSale.objects.create(
            shop=shop,
            customer=customer,
            created_by=request.user,
            plan=plan,
            total_amount=total_amount,
            down_payment=down_payment,
            principal_amount=principal_amount,
            interest_rate=interest_rate,
            total_interest=total_interest,
            total_payout=total_payout,
            months=months,
            monthly_payment=monthly_payment,
            identity_verified=validated_data.get(
                "identity_verified",
                False,
            ),
            credit_score=validated_data.get(
                "credit_score",
                "",
            ),
        )

        # -----------------------------
        # 7. آیتم‌های فروش
        # -----------------------------

        items = validated_data["items"]

        installment_sale_items = []

        for item in items:

            installment_sale_items.append(
                InstallmentSaleItem(
                    sale=sale,
                    product=item.get("product"),
                    device_name=item["device_name"],
                    device_type=item.get("device_type", ""),
                    device_count=item["device_count"],
                    device_unit_price=item["device_unit_price"],
                )
            )

        InstallmentSaleItem.objects.bulk_create(installment_sale_items)

        # -----------------------------
        # 8. ایجاد فاکتور
        # -----------------------------

        invoice = Invoice.objects.create(
            invoice_number=f"INV-{sale.id:08d}",  # type: ignore
            sale=sale,
            shop=shop,
            customer=customer,
            total_amount=total_amount,
            status="ISSUED",
            issued_at=timezone.now(),
        )

        invoice_items = []

        for item in items:

            invoice_items.append(
                InvoiceItem(
                    invoice=invoice,
                    product=item.get("product"),
                    device_name=item["device_name"],
                    device_type=item.get("device_type", ""),
                    quantity=item["device_count"],
                    unit_price=item["device_unit_price"],
                )
            )

        InvoiceItem.objects.bulk_create(invoice_items)

        # -----------------------------
        # 9. ایجاد اقساط
        # -----------------------------

        installment_objects = []

        base_installment = (total_payout / Decimal(months)).quantize(Decimal("1"))

        remaining_amount = total_payout

        for index in range(months):

            if index == months - 1:
                installment_amount = remaining_amount
            else:
                installment_amount = base_installment

            remaining_amount -= installment_amount

            due_date = date.today() + relativedelta(months=index + 1)

            installment_objects.append(
                Installment(
                    sale=sale,
                    month_number=index + 1,
                    due_date=due_date,
                    amount=installment_amount,
                )
            )

        Installment.objects.bulk_create(installment_objects)

        return sale


class InstallmentSerializer(serializers.ModelSerializer):

    class Meta:

        model = Installment

        fields = [
            "id",
            "month_number",
            "due_date",
            "amount",
            "paid_amount",
            "is_paid",
            "paid_at",
        ]


class InstallmentSaleItemDetailSerializer(serializers.ModelSerializer):

    product_name_from_catalog = serializers.CharField(
        source="product.name",
        read_only=True,
        allow_null=True,
    )

    product_sku = serializers.CharField(
        source="product.sku",
        read_only=True,
        allow_null=True,
    )

    total_price = serializers.SerializerMethodField()

    class Meta:
        model = InstallmentSaleItem

        fields = [
            "id",
            "product",
            "product_name_from_catalog",
            "product_sku",
            "device_name",
            "device_type",
            "device_count",
            "device_unit_price",
            "total_price",
            "created_at",
        ]

    def get_total_price(self, obj):
        return obj.total_price


class InstallmentSaleDetailSerializer(serializers.ModelSerializer):

    installments = InstallmentSerializer(
        many=True,
        read_only=True,
    )

    items = InstallmentSaleItemDetailSerializer(
        many=True,
        read_only=True,
    )

    plan_name = serializers.CharField(
        source="plan.name",
        read_only=True,
    )

    plan_code = serializers.CharField(
        source="plan.code",
        read_only=True,
    )

    class Meta:

        model = InstallmentSale

        fields = [
            "id",
            "items",
            "plan",
            "plan_name",
            "plan_code",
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
            "created_at",
            "installments",
        ]


class DashboardRecentActivitySerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.full_name",
        read_only=True,
    )

    product_name = serializers.SerializerMethodField()

    last_payment = serializers.SerializerMethodField()

    status_display = serializers.SerializerMethodField()

    activity_date = serializers.SerializerMethodField()

    class Meta:

        model = InstallmentSale

        fields = [
            "id",
            "customer_name",
            "product_name",
            "activity_date",
            "last_payment",
            "status_display",
        ]

    def get_product_name(self, obj):

        items = obj.items.all()

        if not items:
            return "بدون محصول"

        if items.count() == 1:
            return items.first().device_name

        first_item = items.first()

        return f"{first_item.device_name} " f"(+{items.count() - 1} محصول دیگر)"

    def get_activity_date(self, obj):

        return obj.created_at

    def get_last_payment(self, obj):

        installment = obj.installments.filter(is_paid=True).order_by("-paid_at").first()

        if installment:

            return {
                "amount": installment.paid_amount,
                "description": f"قسط {installment.month_number}",
                "status": "success",
            }

        next_installment = (
            obj.installments.filter(is_paid=False).order_by("month_number").first()
        )

        if next_installment:

            return {
                "amount": next_installment.amount,
                "description": f"قسط {next_installment.month_number}",
                "status": "pending",
            }

        return {
            "amount": 0,
            "description": "بدون پرداخت",
            "status": "pending",
        }

    def get_status_display(self, obj):

        if obj.status == InstallmentSale.Status.COMPLETED:

            return {
                "label": "تکمیل شده",
                "type": "success",
            }

        if obj.status == InstallmentSale.Status.ACTIVE:

            return {
                "label": "فعال",
                "type": "pending",
            }

        return {
            "label": obj.status,
            "type": "error",
        }


class SaleCheckCreateSerializer(serializers.ModelSerializer):

    sale_id = serializers.IntegerField(
        write_only=True,
        min_value=1,
    )

    installment_id = serializers.IntegerField(
        write_only=True,
        required=False,
        allow_null=True,
        min_value=1,
    )

    class Meta:
        model = SaleChecks

        fields = [
            "sale_id",
            "check_type",
            "installment_id",
            "bank_name",
            "check_number",
            "file",
        ]

    def validate(self, attrs):

        request = self.context["request"]

        sale_id = attrs["sale_id"]
        check_type = attrs["check_type"]
        installment_id = attrs.get("installment_id")

        # ---------------------------------
        # 1. پیدا کردن فروش متعلق به فروشگاه
        # ---------------------------------

        shop = Shop.objects.filter(
            owner=request.user,
            status=Shop.Status.APPROVED,
        ).first()

        if not shop:
            raise serializers.ValidationError(
                {"shop": "برای این کاربر فروشگاه تاییدشده‌ای پیدا نشد."}
            )

        try:
            sale = InstallmentSale.objects.get(
                id=sale_id,
                shop=shop,
            )
        except InstallmentSale.DoesNotExist:
            raise serializers.ValidationError(
                {"sale_id": "این فروش وجود ندارد یا متعلق به فروشگاه شما نیست."}
            )

        attrs["sale"] = sale

        # ---------------------------------
        # 2. چک قسط
        # ---------------------------------

        if check_type == SaleChecks.ChecksType.INSTALLMENT:

            if not installment_id:
                raise serializers.ValidationError(
                    {"installment_id": "برای چک قسط باید قسط مشخص شود."}
                )

            try:
                installment = Installment.objects.get(
                    id=installment_id,
                    sale=sale,
                )
            except Installment.DoesNotExist:
                raise serializers.ValidationError(
                    {"installment_id": "این قسط متعلق به این فروش نیست."}
                )

            if installment.is_paid:
                raise serializers.ValidationError(
                    {"installment_id": "این قسط قبلاً پرداخت شده است."}
                )

            # جلوگیری از ثبت چک تکراری برای یک قسط
            if SaleChecks.objects.filter(
                sale=sale,
                installment=installment,
            ).exists():
                raise serializers.ValidationError(
                    {"installment_id": "برای این قسط قبلاً چک ثبت شده است."}
                )

            attrs["installment"] = installment

        # ---------------------------------
        # 3. چک ضمانت
        # ---------------------------------

        elif check_type == SaleChecks.ChecksType.GUARANTEE:

            if installment_id:
                raise serializers.ValidationError(
                    {"installment_id": "چک ضمانت نباید به یک قسط خاص متصل باشد."}
                )

            # فقط یک چک ضمانت برای هر فروش
            if SaleChecks.objects.filter(
                sale=sale,
                check_type=SaleChecks.ChecksType.GUARANTEE,
            ).exists():
                raise serializers.ValidationError(
                    {"check_type": "برای این فروش قبلاً چک ضمانت ثبت شده است."}
                )

            attrs["installment"] = None

        else:
            raise serializers.ValidationError({"check_type": "نوع چک نامعتبر است."})

        return attrs

    def create(self, validated_data):

        validated_data.pop("sale_id", None)
        validated_data.pop("installment_id", None)

        sale = validated_data.pop("sale")
        installment = validated_data.pop("installment", None)

        check = SaleChecks.objects.create(
            sale=sale,
            installment=installment,
            check_type=validated_data["check_type"],
            bank_name=validated_data["bank_name"],
            check_number=validated_data["check_number"],
            file=validated_data["file"],
        )

        return check


class SaleCheckDetailSerializer(serializers.ModelSerializer):

    sale_id = serializers.IntegerField(
        source="sale.id",
        read_only=True,
    )

    installment_id = serializers.IntegerField(
        source="installment.id",
        read_only=True,
        allow_null=True,
    )

    installment_number = serializers.IntegerField(
        source="installment.month_number",
        read_only=True,
        allow_null=True,
    )

    installment_amount = serializers.DecimalField(
        source="installment.amount",
        max_digits=18,
        decimal_places=0,
        read_only=True,
        allow_null=True,
    )

    class Meta:

        model = SaleChecks

        fields = [
            "id",
            "sale_id",
            "check_type",
            "installment_id",
            "installment_number",
            "installment_amount",
            "bank_name",
            "check_number",
            "file",
            "status",
            "reviewed_by",
            "reviewed_at",
            "rejection_reason",
            "uploaded_at",
            "updated_at",
        ]


class SaleCheckUpdateSerializer(serializers.ModelSerializer):

    class Meta:

        model = SaleChecks

        fields = [
            "check_number",
            "bank_name",
            "file",
            "installment",
        ]


class GuaranteeChecksSerializer(serializers.ModelSerializer):

    class Meta:
        model = GuaranteeChecks
        fields = [
            "id",
            "sale",
            "check_number",
            "bank_name",
            "file",
            "status",
            "reviewed_by",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "sale",
            "status",
            "reviewed_by",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]


class GuaranteeCheckRejectSerializer(serializers.Serializer):

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        trim_whitespace=True,
    )
