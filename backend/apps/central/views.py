from django.shortcuts import render
from django.utils import timezone
from django.db import transaction
from django.db.models import Sum, Count, Q
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from apps.central.models import FinancingPlan
from apps.organizations.models import Shop, ShopFinancingPlan
from apps.sales.models import InstallmentSale, SaleChecks, GuaranteeChecks
from apps.financial.models import Contract, ContractNumberSequence
from apps.sales.serializers import (
    GuaranteeChecksSerializer,
    GuaranteeCheckRejectSerializer,
)
from apps.installments.models import Installment
from apps.customers.models import (
    Customer,
    CustomerDocument,
    CreditProfile,
)
from apps.customers.services.financial_profile import FinancialProfileService
from apps.customers.financial_serializers import CustomerFinancialProfileSerializer
from apps.financial.contract_services import ContractService

from .permissions import IsCentralOfficeStaff
from .serializers import (
    CentralShopListSerializer,
    CentralShopDetailSerializer,
    ShopRejectSerializer,
    ShopSuspendSerializer,
    CentralCustomerListSerializer,
    CentralCustomerDetailSerializer,
    CentralCustomerDocumentSerializer,
    CustomerRejectSerializer,
    CustomerSuspendSerializer,
    CustomerBlockSerializer,
    CustomerDocumentRejectSerializer,
    FinancingPlanSerializer,
    ShopFinancingPlanSerializer,
    CentralSaleCheckSerializer,
    SaleCheckRejectSerializer,
)

# Create your views here.


class CentralDashboardView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request):

        today = timezone.localdate()

        # -------------------------
        # SHOPS
        # -------------------------

        total_shops = Shop.objects.count()

        pending_shops = Shop.objects.filter(status=Shop.Status.PENDING).count()

        approved_shops = Shop.objects.filter(status=Shop.Status.APPROVED).count()

        rejected_shops = Shop.objects.filter(status=Shop.Status.REJECTED).count()

        suspended_shops = Shop.objects.filter(status=Shop.Status.SUSPENDED).count()

        # -------------------------
        # CUSTOMERS
        # -------------------------

        total_customers = Customer.objects.count()

        pending_customers = Customer.objects.filter(
            status=Customer.Status.PENDING
        ).count()

        document_review_customers = Customer.objects.filter(
            status=Customer.Status.DOCUMENT_REVIEW
        ).count()

        credit_review_customers = Customer.objects.filter(
            status=Customer.Status.CREDIT_REVIEW
        ).count()

        approved_customers = Customer.objects.filter(
            status=Customer.Status.APPROVED
        ).count()

        rejected_customers = Customer.objects.filter(
            status=Customer.Status.REJECTED
        ).count()

        suspended_customers = Customer.objects.filter(
            status=Customer.Status.SUSPENDED
        ).count()

        blocked_customers = Customer.objects.filter(
            status=Customer.Status.BLOCKED
        ).count()

        # -------------------------
        # DOCUMENTS
        # -------------------------

        total_documents = CustomerDocument.objects.count()

        pending_documents = CustomerDocument.objects.filter(
            status=CustomerDocument.Status.PENDING
        ).count()

        approved_documents = CustomerDocument.objects.filter(
            status=CustomerDocument.Status.APPROVED
        ).count()

        rejected_documents = CustomerDocument.objects.filter(
            status=CustomerDocument.Status.REJECTED
        ).count()

        # -------------------------
        # CREDIT PROFILES
        # -------------------------

        total_credit_profiles = CreditProfile.objects.count()

        pending_credit_profiles = CreditProfile.objects.filter(
            status=CreditProfile.Status.PENDING
        ).count()

        approved_credit_profiles = CreditProfile.objects.filter(
            status=CreditProfile.Status.APPROVED
        ).count()

        rejected_credit_profiles = CreditProfile.objects.filter(
            status=CreditProfile.Status.REJECTED
        ).count()

        # -------------------------
        # SALES
        # -------------------------

        total_sales = InstallmentSale.objects.count()

        total_sales_amount = (
            InstallmentSale.objects.aggregate(total=Sum("total_amount"))["total"] or 0
        )

        today_sales_amount = (
            InstallmentSale.objects.filter(created_at__date=today).aggregate(
                total=Sum("total_amount")
            )["total"]
            or 0
        )

        # -------------------------
        # INSTALLMENTS
        # -------------------------

        total_installments = Installment.objects.count()

        paid_installments = Installment.objects.filter(is_paid=True).count()

        unpaid_installments = Installment.objects.filter(is_paid=False).count()

        overdue_installments = Installment.objects.filter(
            is_paid=False,
            due_date__lt=today,
        ).count()

        # -------------------------
        # RESPONSE
        # -------------------------

        return Response(
            {
                "success": True,
                "stats": {
                    "shops": {
                        "total": total_shops,
                        "pending": pending_shops,
                        "approved": approved_shops,
                        "rejected": rejected_shops,
                        "suspended": suspended_shops,
                    },
                    "customers": {
                        "total": total_customers,
                        "pending": pending_customers,
                        "document_review": document_review_customers,
                        "credit_review": credit_review_customers,
                        "approved": approved_customers,
                        "rejected": rejected_customers,
                        "suspended": suspended_customers,
                        "blocked": blocked_customers,
                    },
                    "documents": {
                        "total": total_documents,
                        "pending": pending_documents,
                        "approved": approved_documents,
                        "rejected": rejected_documents,
                    },
                    "credit_profiles": {
                        "total": total_credit_profiles,
                        "pending": pending_credit_profiles,
                        "approved": approved_credit_profiles,
                        "rejected": rejected_credit_profiles,
                    },
                    "sales": {
                        "total": total_sales,
                        "total_amount": total_sales_amount,
                        "today_amount": today_sales_amount,
                    },
                    "installments": {
                        "total": total_installments,
                        "paid": paid_installments,
                        "unpaid": unpaid_installments,
                        "overdue": overdue_installments,
                    },
                },
            },
            status=status.HTTP_200_OK,
        )


class CentralShopListView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request):

        status_filter = request.query_params.get("status")

        shops = Shop.objects.select_related(
            "owner",
        ).order_by(
            "-created_at",
        )

        if status_filter:

            valid_statuses = {choice[0] for choice in Shop.Status.choices}

            if status_filter not in valid_statuses:

                return Response(
                    {
                        "detail": "وضعیت فروشگاه نامعتبر است.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            shops = shops.filter(
                status=status_filter,
            )

        serializer = CentralShopListSerializer(
            shops,
            many=True,
        )

        return Response(
            {
                "success": True,
                "count": shops.count(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralShopDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request, shop_id):

        shop = get_object_or_404(
            Shop.objects.select_related(
                "owner",
                "reviewed_by",
            ),
            id=shop_id,
        )

        serializer = CentralShopDetailSerializer(
            shop,
        )

        return Response(
            {
                "success": True,
                "shop": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralShopApproveView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, shop_id):

        shop = get_object_or_404(
            Shop,
            id=shop_id,
        )

        if shop.status == Shop.Status.APPROVED:

            return Response(
                {
                    "detail": "این فروشگاه قبلاً تأیید شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if shop.status == Shop.Status.SUSPENDED:

            return Response(
                {
                    "detail": "فروشگاه معلق را نمی‌توان مستقیماً تأیید کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        shop.status = Shop.Status.APPROVED
        shop.reviewed_by = request.user
        shop.reviewed_at = timezone.now()
        shop.rejection_reason = ""
        shop.suspension_reason = ""

        shop.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "suspension_reason",
                "updated_at",
            ],
        )

        # بعد از تأیید فروشگاه، مالک آن به SHOP_OWNER تبدیل می‌شود.
        owner = shop.owner

        if owner.role != "SHOP_OWNER":
            owner.role = "SHOP_OWNER"
            owner.save(update_fields=["role", "updated_at"])

        return Response(
            {
                "success": True,
                "message": "فروشگاه با موفقیت تأیید شد.",
                "shop": CentralShopDetailSerializer(shop).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralShopRejectView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, shop_id):

        shop = get_object_or_404(
            Shop,
            id=shop_id,
        )

        serializer = ShopRejectSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        if shop.status == Shop.Status.APPROVED:

            return Response(
                {
                    "detail": "فروشگاه تأیید شده را نمی‌توان رد کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if shop.status == Shop.Status.REJECTED:

            return Response(
                {
                    "detail": "این فروشگاه قبلاً رد شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        shop.status = Shop.Status.REJECTED
        shop.reviewed_by = request.user
        shop.reviewed_at = timezone.now()
        shop.rejection_reason = serializer.validated_data["reason"]  # type: ignore

        shop.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "فروشگاه با موفقیت رد شد.",
                "shop": CentralShopDetailSerializer(shop).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralShopSuspendView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, shop_id):

        shop = get_object_or_404(
            Shop,
            id=shop_id,
        )

        serializer = ShopSuspendSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        if shop.status != Shop.Status.APPROVED:

            return Response(
                {
                    "detail": "فقط فروشگاه تأیید شده را می‌توان معلق کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        shop.status = Shop.Status.SUSPENDED
        shop.reviewed_by = request.user
        shop.reviewed_at = timezone.now()
        shop.suspension_reason = serializer.validated_data["reason"]  # type: ignore

        shop.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "suspension_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "فروشگاه با موفقیت معلق شد.",
                "shop": CentralShopDetailSerializer(shop).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralShopActivateView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, shop_id):

        shop = get_object_or_404(
            Shop,
            id=shop_id,
        )

        if shop.status != Shop.Status.SUSPENDED:

            return Response(
                {
                    "detail": "فقط فروشگاه معلق را می‌توان فعال کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        shop.status = Shop.Status.APPROVED
        shop.reviewed_by = request.user
        shop.reviewed_at = timezone.now()
        shop.suspension_reason = ""

        shop.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "suspension_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "فروشگاه با موفقیت فعال شد.",
                "shop": CentralShopDetailSerializer(shop).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralFinancingPlanListView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request):

        plans = FinancingPlan.objects.all().order_by("id")

        serializer = FinancingPlanSerializer(
            plans,
            many=True,
        )

        return Response(
            {
                "success": True,
                "count": plans.count(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralFinancingPlanDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def patch(self, request, plan_id):

        plan = get_object_or_404(
            FinancingPlan,
            id=plan_id,
        )

        serializer = FinancingPlanSerializer(
            plan,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        serializer.save()

        return Response(
            {
                "success": True,
                "message": "تنظیمات طرح با موفقیت بروزرسانی شد.",
                "plan": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralFinancingPlanToggleView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, plan_id):

        plan = get_object_or_404(
            FinancingPlan,
            id=plan_id,
        )

        plan.is_active = not plan.is_active
        plan.save(
            update_fields=[
                "is_active",
                "updated_at",
            ]
        )

        return Response(
            {
                "success": True,
                "message": ("طرح فعال شد." if plan.is_active else "طرح غیرفعال شد."),
                "plan": FinancingPlanSerializer(plan).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralShopFinancingPlansView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get_shop(self, shop_id):

        return get_object_or_404(
            Shop,
            id=shop_id,
        )

    def get(self, request, shop_id):

        shop = self.get_shop(shop_id)

        assignments = (
            ShopFinancingPlan.objects.filter(shop=shop)
            .select_related("plan", "assigned_by")
            .order_by("plan__id")
        )

        serializer = ShopFinancingPlanSerializer(
            assignments,
            many=True,
        )

        return Response(
            {
                "success": True,
                "shop_id": shop.id,  # type: ignore
                "shop_name": shop.name,
                "count": assignments.count(),
                "plans": serializer.data,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request, shop_id):

        shop = self.get_shop(shop_id)

        plan_id = request.data.get("plan_id")

        if not plan_id:

            return Response(
                {"plan_id": "شناسه طرح الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        plan = get_object_or_404(
            FinancingPlan,
            id=plan_id,
        )

        if not plan.is_active:

            return Response(
                {"detail": "این طرح در حال حاضر غیرفعال است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        assignment, created = ShopFinancingPlan.objects.get_or_create(
            shop=shop,
            plan=plan,
            defaults={
                "assigned_by": request.user,
                "is_active": True,
            },
        )

        if not created:

            if assignment.is_active:

                return Response(
                    {"detail": "این طرح قبلاً برای این فروشگاه فعال شده است."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            assignment.is_active = True
            assignment.assigned_by = request.user
            assignment.save(
                update_fields=[
                    "is_active",
                    "assigned_by",
                ]
            )

        serializer = ShopFinancingPlanSerializer(
            assignment,
        )

        return Response(
            {
                "success": True,
                "message": "طرح با موفقیت برای فروشگاه فعال شد.",
                "assignment": serializer.data,
            },
            status=status.HTTP_201_CREATED,
        )


class CentralShopFinancingPlanRemoveView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, shop_id, plan_id):

        shop = get_object_or_404(
            Shop,
            id=shop_id,
        )

        assignment = get_object_or_404(
            ShopFinancingPlan,
            shop=shop,
            plan_id=plan_id,
        )

        assignment.is_active = False

        assignment.save(
            update_fields=[
                "is_active",
            ]
        )

        return Response(
            {
                "success": True,
                "message": "دسترسی این طرح برای فروشگاه غیرفعال شد.",
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerListView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request):

        status_filter = request.query_params.get("status")

        customers = Customer.objects.select_related(
            "shop",
            "reviewed_by",
            "credit_profile",
        ).order_by(
            "-created_at",
        )

        if status_filter:

            valid_statuses = {choice[0] for choice in Customer.Status.choices}

            if status_filter not in valid_statuses:

                return Response(
                    {
                        "detail": "وضعیت مشتری نامعتبر است.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            customers = customers.filter(
                status=status_filter,
            )

        serializer = CentralCustomerListSerializer(
            customers,
            many=True,
        )

        return Response(
            {
                "success": True,
                "count": customers.count(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer.objects.select_related(
                "shop",
                "reviewed_by",
                "credit_profile",
            ),
            id=customer_id,
        )

        serializer = CentralCustomerDetailSerializer(
            customer,
        )

        return Response(
            {
                "success": True,
                "customer": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerDocumentsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        documents = customer.documents.select_related(  # type: ignore
            "reviewed_by",
        ).order_by(
            "-uploaded_at",
        )

        serializer = CentralCustomerDocumentSerializer(
            documents,
            many=True,
            context={
                "request": request,
            },
        )

        return Response(
            {
                "success": True,
                "customer_id": customer.id,  # type: ignore
                "customer_name": customer.full_name,
                "count": documents.count(),
                "documents": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerDocumentApproveView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id, document_id):

        document = get_object_or_404(
            CustomerDocument.objects.select_related(
                "customer",
            ),
            id=document_id,
            customer_id=customer_id,
        )

        if document.status == CustomerDocument.Status.APPROVED:

            return Response(
                {
                    "detail": "این مدرک قبلاً تأیید شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if document.status == CustomerDocument.Status.REJECTED:

            return Response(
                {
                    "detail": "مدرک رد شده را نمی‌توان مستقیماً تأیید کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        document.status = CustomerDocument.Status.APPROVED
        document.reviewed_by = request.user
        document.reviewed_at = timezone.now()
        document.rejection_reason = ""

        document.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        customer = document.customer

        all_documents_approved = not customer.documents.exclude(  # type: ignore
            status=CustomerDocument.Status.APPROVED,
        ).exists()

        if all_documents_approved:

            customer.status = Customer.Status.CREDIT_REVIEW
            customer.reviewed_by = request.user
            customer.reviewed_at = timezone.now()

            customer.save(
                update_fields=[
                    "status",
                    "reviewed_by",
                    "reviewed_at",
                    "updated_at",
                ],
            )

        return Response(
            {
                "success": True,
                "message": "مدرک با موفقیت تأیید شد.",
                "document": CentralCustomerDocumentSerializer(
                    document,
                    context={
                        "request": request,
                    },
                ).data,
                "customer_status": customer.status,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerDocumentRejectView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id, document_id):

        document = get_object_or_404(
            CustomerDocument.objects.select_related(
                "customer",
            ),
            id=document_id,
            customer_id=customer_id,
        )

        serializer = CustomerDocumentRejectSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        if document.status == CustomerDocument.Status.APPROVED:

            return Response(
                {
                    "detail": "مدرک تأیید شده را نمی‌توان رد کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if document.status == CustomerDocument.Status.REJECTED:

            return Response(
                {
                    "detail": "این مدرک قبلاً رد شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        document.status = CustomerDocument.Status.REJECTED
        document.reviewed_by = request.user
        document.reviewed_at = timezone.now()
        document.rejection_reason = serializer.validated_data["reason"]  # type: ignore

        document.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        customer = document.customer

        customer.status = Customer.Status.REJECTED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.rejection_reason = (
            f"مدرک {document.get_document_type_display()} رد شد: "  # type: ignore
            f"{document.rejection_reason}"
        )

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "مدرک با موفقیت رد شد.",
                "document": CentralCustomerDocumentSerializer(
                    document,
                    context={
                        "request": request,
                    },
                ).data,
                "customer_status": customer.status,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerApproveView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    @transaction.atomic
    def post(self, request, customer_id):

        customer = get_object_or_404(
            Customer.objects.select_for_update(),
            id=customer_id,
        )

        if customer.status == Customer.Status.APPROVED:

            return Response(
                {
                    "detail": "این مشتری قبلاً تأیید شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if customer.status == Customer.Status.SUSPENDED:

            return Response(
                {
                    "detail": "مشتری معلق را نمی‌توان مستقیماً تأیید کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if customer.status == Customer.Status.BLOCKED:

            return Response(
                {
                    "detail": "مشتری مسدود را نمی‌توان مستقیماً تأیید کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ======================================================
        # 1. پیدا کردن آخرین فروش اقساطی مشتری
        # ======================================================

        sale = (
            InstallmentSale.objects.select_related(
                "customer",
                "shop",
                "shop__owner",
                "created_by",
                "plan",
            )
            .prefetch_related(
                "items",
                "installments",
                "checks",
                "guarantee_checks",
            )
            .filter(
                customer=customer,
            )
            .order_by("-created_at")
            .first()
        )

        if not sale:
            return Response(
                {
                    "detail": "برای این مشتری فروش اقساطی ثبت نشده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ======================================================
        # 2. بررسی وضعیت فروش
        # ======================================================

        if sale.status in {
            InstallmentSale.Status.DRAFT,
            InstallmentSale.Status.CANCELLED,
        }:
            return Response(
                {
                    "detail": "وضعیت فروش اجازه تأیید مشتری و ایجاد قرارداد را نمی‌دهد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ======================================================
        # 3. جلوگیری از ایجاد قرارداد تکراری
        # ======================================================

        existing_contract = (
            Contract.objects.select_for_update()
            .filter(
                sale=sale,
            )
            .first()
        )

        if existing_contract:
            return Response(
                {
                    "detail": "برای فروش این مشتری قبلاً قرارداد ایجاد شده است.",
                    "contract_id": existing_contract.id,  # type: ignore
                    "contract_status": existing_contract.status,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ======================================================
        # 4. تأیید مشتری
        # ======================================================

        customer.status = Customer.Status.APPROVED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.rejection_reason = ""
        customer.suspension_reason = ""
        customer.blocked_reason = ""

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "suspension_reason",
                "blocked_reason",
                "updated_at",
            ],
        )

        # ======================================================
        # 5. ایجاد قرارداد به صورت DRAFT
        # ======================================================

        sequence = ContractNumberSequence.objects.select_for_update().get(
            name="SALE_CONTRACT",
        )

        contract_number = sequence.next_number

        sequence.next_number += 1

        sequence.save(
            update_fields=[
                "next_number",
                "updated_at",
            ]
        )

        contract_data = ContractService.build_contract_data(
            sale,
        )

        contract_data["contract_number"] = contract_number

        contract = Contract.objects.create(
            sale=sale,
            contract_number=contract_number,
            status=Contract.Status.DRAFT,
            contract_data=contract_data,
        )

        # ======================================================
        # 6. Response
        # ======================================================

        return Response(
            {
                "success": True,
                "message": "مشتری با موفقیت تأیید شد و قرارداد به صورت پیش‌نویس ایجاد شد.",
                "customer": CentralCustomerDetailSerializer(customer).data,
                "contract": {
                    "id": contract.id,  # type: ignore
                    "status": contract.status,
                    "contract_number": contract.contract_number,
                    "sale_id": sale.id,  # type: ignore
                },
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerRejectView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        serializer = CustomerRejectSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        if customer.status == Customer.Status.APPROVED:

            return Response(
                {
                    "detail": "مشتری تأیید شده را نمی‌توان رد کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if customer.status == Customer.Status.REJECTED:

            return Response(
                {
                    "detail": "این مشتری قبلاً رد شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if customer.status == Customer.Status.BLOCKED:

            return Response(
                {
                    "detail": "مشتری مسدود را نمی‌توان رد کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        customer.status = Customer.Status.REJECTED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.rejection_reason = serializer.validated_data["reason"]  # type: ignore

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "مشتری با موفقیت رد شد.",
                "customer": CentralCustomerDetailSerializer(customer).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerSuspendView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        serializer = CustomerSuspendSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        if customer.status != Customer.Status.APPROVED:

            return Response(
                {
                    "detail": "فقط مشتری تأیید شده را می‌توان معلق کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        customer.status = Customer.Status.SUSPENDED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.suspension_reason = serializer.validated_data["reason"]  # type: ignore

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "suspension_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "مشتری با موفقیت معلق شد.",
                "customer": CentralCustomerDetailSerializer(customer).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerActivateView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        if customer.status != Customer.Status.SUSPENDED:

            return Response(
                {
                    "detail": "فقط مشتری معلق را می‌توان فعال کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        customer.status = Customer.Status.APPROVED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.suspension_reason = ""

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "suspension_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "مشتری با موفقیت فعال شد.",
                "customer": CentralCustomerDetailSerializer(customer).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerBlockView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        serializer = CustomerBlockSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        if customer.status == Customer.Status.BLOCKED:

            return Response(
                {
                    "detail": "این مشتری قبلاً مسدود شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        customer.status = Customer.Status.BLOCKED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.blocked_reason = serializer.validated_data["reason"]  # type: ignore

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "blocked_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "مشتری با موفقیت مسدود شد.",
                "customer": CentralCustomerDetailSerializer(customer).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerUnblockView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        if customer.status != Customer.Status.BLOCKED:

            return Response(
                {
                    "detail": "فقط مشتری مسدود را می‌توان رفع مسدودی کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        customer.status = Customer.Status.APPROVED
        customer.reviewed_by = request.user
        customer.reviewed_at = timezone.now()
        customer.blocked_reason = ""

        customer.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "blocked_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "مسدودی مشتری با موفقیت رفع شد.",
                "customer": CentralCustomerDetailSerializer(customer).data,
            },
            status=status.HTTP_200_OK,
        )


class CentralCustomerFinancialProfileView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer.objects.select_related(
                "credit_profile",
                "shop",
            ),
            id=customer_id,
        )

        data = FinancialProfileService.build(customer)

        serializer = CustomerFinancialProfileSerializer(data)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralSaleChecksView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request, sale_id):

        sale = get_object_or_404(
            InstallmentSale.objects.select_related(
                "customer",
                "shop",
            ),
            id=sale_id,
        )

        checks = (
            SaleChecks.objects.filter(
                sale=sale,
            )
            .select_related(
                "sale",
                "sale__customer",
                "sale__shop",
                "installment",
                "reviewed_by",
            )
            .order_by(
                "-uploaded_at",
            )
        )

        serializer = CentralSaleCheckSerializer(
            checks,
            many=True,
            context={"request": request},
        )

        return Response(
            {
                "success": True,
                "sale_id": sale.id,  # type: ignore
                "customer_name": sale.customer.full_name,
                "shop_name": sale.shop.name,
                "count": checks.count(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralApproveSaleCheckView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, check_id):

        check = get_object_or_404(
            SaleChecks,
            id=check_id,
        )

        if check.status == SaleChecks.Status.APPROVED:
            return Response(
                {"detail": "این چک قبلاً تایید شده است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        check.status = SaleChecks.Status.APPROVED
        check.reviewed_by = request.user
        check.reviewed_at = timezone.now()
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

        return Response(
            {
                "success": True,
                "message": "چک تایید شد.",
            }
        )


class CentralRejectSaleCheckView(APIView):
    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, check_id):

        serializer = CustomerDocumentRejectSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        check = get_object_or_404(
            SaleChecks,
            id=check_id,
        )

        check.status = SaleChecks.Status.REJECTED
        check.reviewed_by = request.user
        check.reviewed_at = timezone.now()
        check.rejection_reason = serializer.validated_data["reason"]  # type: ignore

        check.save(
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
                "message": "چک رد شد.",
            }
        )


class CentralCustomerGuaranteeChecksView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        sale = (
            InstallmentSale.objects.filter(
                customer=customer,
            )
            .order_by("-created_at")
            .first()
        )

        if not sale:

            return Response(
                {
                    "error": "Installment sale not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        guarantee_checks = (
            sale.guarantee_checks.all()  # type: ignore
            .select_related(
                "sale",
                "reviewed_by",
            )
            .order_by(
                "-created_at",
            )
        )

        serializer = GuaranteeChecksSerializer(
            guarantee_checks,
            many=True,
            context={
                "request": request,
            },
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralApproveGuaranteeCheckView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, check_id):

        check = get_object_or_404(
            GuaranteeChecks,
            id=check_id,
        )

        if check.status == GuaranteeChecks.Status.APPROVED:

            return Response(
                {
                    "detail": "این چک ضمانت قبلاً تأیید شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if check.status == GuaranteeChecks.Status.REJECTED:

            return Response(
                {
                    "detail": "چک ضمانت رد شده را نمی‌توان مستقیماً تأیید کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        check.status = GuaranteeChecks.Status.APPROVED
        check.reviewed_by = request.user
        check.reviewed_at = timezone.now()  # type: ignore
        check.rejection_reason = ""

        check.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "چک ضمانت با موفقیت تأیید شد.",
            },
            status=status.HTTP_200_OK,
        )


class CentralRejectGuaranteeCheckView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOfficeStaff,
    ]

    def post(self, request, check_id):

        serializer = GuaranteeCheckRejectSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        check = get_object_or_404(
            GuaranteeChecks,
            id=check_id,
        )

        if check.status == GuaranteeChecks.Status.APPROVED:

            return Response(
                {
                    "detail": "چک ضمانت تأیید شده را نمی‌توان رد کرد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if check.status == GuaranteeChecks.Status.REJECTED:

            return Response(
                {
                    "detail": "این چک ضمانت قبلاً رد شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        check.status = GuaranteeChecks.Status.REJECTED
        check.reviewed_by = request.user
        check.reviewed_at = timezone.now()  # type: ignore
        check.rejection_reason = serializer.validated_data["reason"]  # type: ignore

        check.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        return Response(
            {
                "success": True,
                "message": "چک ضمانت رد شد.",
                "rejection_reason": check.rejection_reason,
            },
            status=status.HTTP_200_OK,
        )
