from django.shortcuts import render, get_object_or_404
from django.utils import timezone
from django.db import transaction
from django.db.models import Sum, Count, Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from apps.customers.models import Customer
from apps.payments.models import Payment
from apps.payments.serializers import InstallmentPaymentCreateSerializer
from .models import InstallmentSale, SaleChecks
from .serializers import (
    InstallmentSaleCreateSerializer,
    InstallmentSaleDetailSerializer,
    DashboardRecentActivitySerializer,
    SaleCheckCreateSerializer,
    SaleCheckDetailSerializer,
    SaleCheckUpdateSerializer,
)
from apps.installments.models import Installment
from apps.organizations.models import Shop, ShopFinancingPlan
from apps.central.serializers import ShopFinancingPlanSerializer

# Create your views here.


class InstallmentSaleCreateView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = InstallmentSaleCreateSerializer(
            data=request.data, context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        sale = serializer.save()

        return Response(
            {
                "success": True,
                "message": "پرونده فروش اقساطی با موفقیت ثبت شد.",
                "sale_id": sale.id,  # type: ignore
                "customer_id": sale.customer.id,  # type: ignore
            },
            status=status.HTTP_201_CREATED,
        )


class ShopCustomerInstallmentsView(APIView):

    permission_classes = [IsAuthenticated]

    def get_shop(self, user):

        shop = user.owned_shops.filter(
            status="APPROVED",
        ).first()

        if shop:
            return shop

        return user.managed_shops.filter(
            status="APPROVED",
        ).first()

    def get(self, request, customer_id):

        shop = self.get_shop(request.user)

        if not shop:

            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        customer = Customer.objects.filter(
            id=customer_id,
            shop=shop,
        ).first()

        if not customer:

            return Response(
                {"error": "Customer not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        sales = InstallmentSale.objects.filter(
            customer=customer,
            shop=shop,
        ).prefetch_related(
            "installments",
        )

        serializer = InstallmentSaleDetailSerializer(
            sales,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class InstallmentPaymentView(APIView):

    permission_classes = [IsAuthenticated]

    def get_shop(self, user):

        shop = user.owned_shops.filter(
            status="APPROVED",
        ).first()

        if shop:
            return shop

        return user.managed_shops.filter(
            status="APPROVED",
        ).first()

    @transaction.atomic
    def patch(self, request, installment_id):

        shop = self.get_shop(request.user)

        if not shop:
            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        # --------------------------------------------------
        # Payment data
        # --------------------------------------------------

        serializer = InstallmentPaymentCreateSerializer(
            data=request.data,
        )

        serializer.is_valid(raise_exception=True)

        payment_method = serializer.validated_data["payment_method"]  # type: ignore
        transaction_id = serializer.validated_data.get(  # type: ignore
            "transaction_id",
            "",
        ).strip()
        description = serializer.validated_data.get(  # type: ignore
            "description",
            "",
        ).strip()

        # --------------------------------------------------
        # پیدا کردن قسط
        # --------------------------------------------------

        installment = (
            Installment.objects.select_for_update()
            .select_related(
                "sale",
                "sale__customer",
                "sale__shop",
            )
            .filter(
                id=installment_id,
                sale__shop=shop,
            )
            .first()
        )

        if not installment:
            return Response(
                {
                    "error": "این قسط وجود ندارد یا متعلق به فروشگاه شما نیست.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        # --------------------------------------------------
        # بررسی پرداخت قبلی
        # --------------------------------------------------

        if installment.is_paid:
            return Response(
                {
                    "error": "این قسط قبلاً پرداخت شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # --------------------------------------------------
        # جلوگیری از transaction تکراری
        # --------------------------------------------------

        if transaction_id:

            existing_payment = Payment.objects.filter(
                transaction_id=transaction_id,
            ).first()

            if existing_payment:

                return Response(
                    {
                        "error": "این شماره پیگیری قبلاً ثبت شده است.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        # --------------------------------------------------
        # مبلغ واقعی پرداخت
        #
        # مبلغ از دیتابیس گرفته می‌شود.
        # Frontend حق تعیین مبلغ را ندارد.
        # --------------------------------------------------

        payment_amount = installment.amount

        # --------------------------------------------------
        # ایجاد Payment
        # --------------------------------------------------

        payment = Payment.objects.create(
            installment=installment,
            amount=payment_amount,
            payment_method=payment_method,
            description=description,
            status="SUCCESS",
            transaction_id=transaction_id or None,
            paid_by=request.user,
            paid_at=timezone.now(),
        )

        # --------------------------------------------------
        # تسویه قسط
        # --------------------------------------------------

        installment.paid_amount = payment_amount
        installment.is_paid = True
        installment.paid_at = payment.paid_at

        installment.save(
            update_fields=[
                "paid_amount",
                "is_paid",
                "paid_at",
            ]
        )

        # --------------------------------------------------
        # آپدیت تعداد اقساط پرداخت‌شده
        # --------------------------------------------------

        sale = installment.sale

        paid_installments_count = sale.installments.filter(
            is_paid=True,
        ).count()

        sale.paid_installments = paid_installments_count

        # --------------------------------------------------
        # وضعیت فروش
        # --------------------------------------------------

        if paid_installments_count >= sale.months:

            if sale.checks_complete:
                sale.status = InstallmentSale.Status.COMPLETED
            else:
                sale.status = InstallmentSale.Status.ACTIVE

        else:

            sale.status = InstallmentSale.Status.ACTIVE

        sale.save(
            update_fields=[
                "paid_installments",
                "status",
                "updated_at",
            ]
        )

        # --------------------------------------------------
        # Response
        # --------------------------------------------------

        return Response(
            {
                "success": True,
                "message": "پرداخت قسط با موفقیت ثبت شد.",
                "payment": {
                    "id": payment.id,  # type: ignore
                    "amount": payment.amount,
                    "payment_method": payment.payment_method,
                    "status": payment.status,
                    "transaction_id": payment.transaction_id,
                    "paid_at": payment.paid_at,
                },
                "installment": {
                    "id": installment.id,  # type: ignore
                    "month_number": installment.month_number,
                    "due_date": installment.due_date,
                    "amount": installment.amount,
                    "paid_amount": installment.paid_amount,
                    "is_paid": installment.is_paid,
                    "paid_at": installment.paid_at,
                },
                "paid_installments": sale.paid_installments,
                "sale_status": sale.status,
            },
            status=status.HTTP_200_OK,
        )


class SaleChecksView(APIView):

    permission_classes = [IsAuthenticated]

    def get_shop(self, user):
        return user.owned_shops.filter(
            status="APPROVED",
        ).first()

    def post(self, request):
        serializer = SaleCheckCreateSerializer(
            data=request.data,
            context={"request": request},
        )

        serializer.is_valid(raise_exception=True)

        check = serializer.save()

        return Response(
            {
                "success": True,
                "message": "چک با موفقیت ثبت شد.",
                "check": SaleCheckDetailSerializer(check).data,
            },
            status=status.HTTP_201_CREATED,
        )

    def get(self, request, sale_id):

        shop = self.get_shop(request.user)

        if not shop:
            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        sale = InstallmentSale.objects.filter(
            id=sale_id,
            shop=shop,
        ).first()

        if not sale:
            return Response(
                {"error": "این فروش وجود ندارد یا متعلق به فروشگاه شما نیست."},
                status=status.HTTP_404_NOT_FOUND,
            )

        checks = (
            SaleChecks.objects.filter(sale=sale)
            .select_related(
                "sale",
                "installment",
                "reviewed_by",
            )
            .order_by("-uploaded_at")
        )

        serializer = SaleCheckDetailSerializer(
            checks,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    def patch(self, request, check_id):

        check = get_object_or_404(
            SaleChecks,
            id=check_id,
            sale__shop__owner=request.user,
        )

        if check.status != SaleChecks.Status.REJECTED:

            return Response(
                {"error": "فقط چک رد شده قابل ویرایش است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = SaleCheckUpdateSerializer(
            check,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(raise_exception=True)

        check = serializer.save()

        check.status = SaleChecks.Status.PENDING  # type: ignore
        check.reviewed_by = None  # type: ignore
        check.reviewed_at = None  # type: ignore
        check.rejection_reason = ""  # type: ignore

        check.save(  # type: ignore
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ]
        )

        return Response(
            {
                "success": True,
                "message": "چک اصلاح شد و دوباره برای بررسی ارسال شد.",
                "check": SaleCheckDetailSerializer(check).data,
            },
            status=status.HTTP_200_OK,
        )

    def delete(self, request, check_id):

        check = get_object_or_404(
            SaleChecks,
            id=check_id,
            sale__shop__owner=request.user,
        )

        if check.status == SaleChecks.Status.APPROVED:

            return Response(
                {"error": "چک تایید شده قابل حذف نیست."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        check.delete()

        return Response(
            {"success": True, "message": "چک حذف شد."},
            status=status.HTTP_200_OK,
        )


class PendingSaleChecksView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # فعلاً فقط SUPER_ADMIN اجازه بررسی چک‌ها را دارد.
        if request.user.role != "SUPER_ADMIN":
            return Response(
                {"error": "شما اجازه بررسی چک‌ها را ندارید."},
                status=status.HTTP_403_FORBIDDEN,
            )

        checks = (
            SaleChecks.objects.filter(
                status=SaleChecks.Status.PENDING,
            )
            .select_related(
                "sale",
                "sale__shop",
                "sale__customer",
                "installment",
            )
            .order_by("uploaded_at")
        )

        serializer = SaleCheckDetailSerializer(
            checks,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class SaleCheckReviewView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, check_id):

        if request.user.role != "SUPER_ADMIN":
            return Response(
                {"error": "شما اجازه بررسی چک‌ها را ندارید."},
                status=status.HTTP_403_FORBIDDEN,
            )

        check = (
            SaleChecks.objects.select_related(
                "sale",
                "sale__customer",
                "sale__shop",
                "installment",
            )
            .filter(
                id=check_id,
            )
            .first()
        )

        if not check:
            return Response(
                {"error": "چک موردنظر پیدا نشد."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if check.status != SaleChecks.Status.PENDING:
            return Response(
                {"error": "این چک قبلاً بررسی شده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        review_status = request.data.get("status")
        rejection_reason = request.data.get(
            "rejection_reason",
            "",
        )

        if review_status not in [
            SaleChecks.Status.APPROVED,
            SaleChecks.Status.REJECTED,
        ]:
            return Response(
                {
                    "error": (
                        "وضعیت بررسی نامعتبر است. " "فقط APPROVED یا REJECTED مجاز است."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if review_status == SaleChecks.Status.REJECTED and not rejection_reason.strip():
            return Response(
                {"rejection_reason": ("برای رد کردن چک، دلیل رد الزامی است.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        check.status = review_status
        check.reviewed_by = request.user
        check.reviewed_at = timezone.now()

        if review_status == SaleChecks.Status.REJECTED:
            check.rejection_reason = rejection_reason.strip()
        else:
            check.rejection_reason = ""

        check.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ]
        )

        sale = check.sale

        if sale.paid_installments >= sale.months and sale.checks_complete:
            sale.status = InstallmentSale.Status.COMPLETED
            sale.save(
                update_fields=[
                    "status",
                    "updated_at",
                ]
            )

        return Response(
            {
                "success": True,
                "message": (
                    "چک با موفقیت تأیید شد."
                    if review_status == SaleChecks.Status.APPROVED
                    else "چک با موفقیت رد شد."
                ),
                "check": SaleCheckDetailSerializer(check).data,
            },
            status=status.HTTP_200_OK,
        )


class ShopDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get_shop(self, user):

        return user.owned_shops.filter(
            status="APPROVED",
        ).first()

    def get(self, request):

        shop = self.get_shop(request.user)

        if not shop:
            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        today = timezone.localdate()

        sales = InstallmentSale.objects.filter(
            shop=shop,
        )

        # -----------------------------
        # 1. فروش‌های امروز
        # -----------------------------

        today_sales = (
            sales.filter(
                created_at__date=today,
            ).aggregate(
                total=Sum("total_amount"),
            )["total"]
            or 0
        )

        # -----------------------------
        # 2. اقساط فعال
        # -----------------------------

        active_installments = Installment.objects.filter(
            sale__shop=shop,
            is_paid=False,
            due_date__gte=today,
        ).count()

        # -----------------------------
        # 3. اقساط دارای دیرکرد
        # -----------------------------

        overdue_payments = Installment.objects.filter(
            sale__shop=shop,
            is_paid=False,
            due_date__lt=today,
        ).count()

        # -----------------------------
        # 4. آخرین فروش‌ها
        # -----------------------------

        recent_sales = (
            sales.select_related(
                "customer",
                "plan",
            )
            .prefetch_related(
                "installments",
                "items",
            )
            .order_by(
                "-created_at",
            )[:10]
        )

        recent_activities = []

        for sale in recent_sales:

            installments = list(sale.installments.all())  # type: ignore

            items = list(sale.items.all())  # type: ignore

            # -----------------------------
            # نام محصولات فروش
            # -----------------------------

            if items:

                if len(items) == 1:

                    product_name = items[0].device_name

                else:

                    product_name = (
                        f"{items[0].device_name} " f"(+{len(items) - 1} محصول دیگر)"
                    )

            else:

                product_name = "بدون محصول"

            # -----------------------------
            # آیا تمام اقساط پرداخت شده؟
            # -----------------------------

            all_installments_paid = len(installments) > 0 and all(
                installment.is_paid for installment in installments
            )

            # -----------------------------
            # پیدا کردن قسط دارای دیرکرد
            # -----------------------------

            overdue_installment = next(
                (
                    installment
                    for installment in installments
                    if (not installment.is_paid and installment.due_date < today)
                ),
                None,
            )

            # -----------------------------
            # تعیین وضعیت فعالیت
            # -----------------------------

            if all_installments_paid:

                activity_status = "paid"
                status_label = "پرداخت کامل"

                amount = sale.total_amount
                description = "تسویه کامل"

            elif overdue_installment:

                activity_status = "overdue"
                status_label = "دیرکرد"

                amount = overdue_installment.amount
                description = f"قسط {overdue_installment.month_number}"

            else:

                activity_status = "pending"
                status_label = "در انتظار پرداخت"

                amount = sale.down_payment
                description = "پیش‌پرداخت"

            # -----------------------------
            # اضافه کردن فعالیت
            # -----------------------------

            recent_activities.append(
                {
                    "id": sale.id,  # type: ignore
                    "customer_name": sale.customer.full_name,
                    "product_name": product_name,
                    "date": sale.created_at,
                    "amount": amount,
                    "description": description,
                    "status": activity_status,
                    "status_label": status_label,
                }
            )

        return Response(
            {
                "stats": {
                    "today_sales": today_sales,
                    "active_installments": active_installments,
                    "overdue_payments": overdue_payments,
                },
                "recent_activities": recent_activities,
            },
            status=status.HTTP_200_OK,
        )


class DashboardRecentActivitiesView(APIView):

    permission_classes = [IsAuthenticated]

    def get_shop(self, user):

        return user.owned_shops.filter(
            status="APPROVED",
        ).first()

    def get(self, request):

        shop = self.get_shop(request.user)

        if not shop:

            return Response(
                {
                    "error": "Shop not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        sales = (
            InstallmentSale.objects.filter(shop=shop)
            .select_related("customer")
            .prefetch_related("installments")
            .order_by("-created_at")[:10]
        )

        serializer = DashboardRecentActivitySerializer(
            sales,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopFinancingPlansView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get(self, request):

        shop = Shop.objects.filter(
            owner=request.user,
            status=Shop.Status.APPROVED,
        ).first()

        if not shop:
            return Response(
                {"detail": "فروشگاه تاییدشده‌ای برای این کاربر پیدا نشد."},
                status=status.HTTP_404_NOT_FOUND,
            )

        assignments = (
            ShopFinancingPlan.objects.filter(
                shop=shop,
                is_active=True,
                plan__is_active=True,
            )
            .select_related("plan")
            .order_by("plan__id")
        )

        serializer = ShopFinancingPlanSerializer(
            assignments,
            many=True,
        )

        return Response(
            {
                "success": True,
                "count": assignments.count(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class SaleChecksCreateView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def post(self, request):

        serializer = SaleCheckCreateSerializer(
            data=request.data, context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        check = serializer.save()

        return Response(
            {
                "success": True,
                "message": "چک با موفقیت ثبت شد.",
                "check": SaleCheckDetailSerializer(check).data,
            },
            status=status.HTTP_201_CREATED,
        )


class SaleChecksListView(APIView):

    permission_classes = [IsAuthenticated]

    def get_shop(self, user):

        shop = user.owned_shops.filter(status="APPROVED").first()

        if shop:
            return shop

        return user.managed_shops.filter(status="APPROVED").first()

    def get(self, request, sale_id):

        shop = self.get_shop(request.user)

        if not shop:

            return Response({"error": "Shop not found"}, status=404)

        sale = InstallmentSale.objects.filter(id=sale_id, shop=shop).first()

        if not sale:

            return Response({"error": "Sale not found"}, status=404)

        checks = (
            SaleChecks.objects.filter(sale=sale)
            .select_related("installment", "reviewed_by")
            .order_by("-uploaded_at")
        )

        serializer = SaleCheckDetailSerializer(checks, many=True)

        return Response(serializer.data, status=200)


class SaleCheckUpdateView(APIView):

    permission_classes = [IsAuthenticated]

    def patch(self, request, check_id):

        check = get_object_or_404(
            SaleChecks, id=check_id, sale__shop__owner=request.user
        )

        if check.status != SaleChecks.Status.REJECTED:

            return Response({"error": "فقط چک رد شده قابل ویرایش است."}, status=400)

        serializer = SaleCheckUpdateSerializer(check, data=request.data, partial=True)

        serializer.is_valid(raise_exception=True)

        check = serializer.save()

        check.status = SaleChecks.Status.PENDING  # type: ignore
        check.reviewed_by = None  # type: ignore
        check.reviewed_at = None  # type: ignore
        check.rejection_reason = ""  # type: ignore

        check.save(  # type: ignore
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ]
        )

        return Response(
            {
                "success": True,
                "message": "چک مجدداً برای بررسی ارسال شد.",
                "check": SaleCheckDetailSerializer(check).data,
            }
        )


class SaleCheckDeleteView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(self, request, check_id):

        check = get_object_or_404(
            SaleChecks, id=check_id, sale__shop__owner=request.user
        )

        if check.status == SaleChecks.Status.APPROVED:

            return Response({"error": "چک تایید شده قابل حذف نیست."}, status=400)

        check.delete()

        return Response({"success": True, "message": "چک حذف شد."}, status=200)
