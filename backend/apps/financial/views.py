from django.shortcuts import render
from django.shortcuts import get_object_or_404
from django.db.models import Q
from django.http import FileResponse
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


from apps.customers.models import Customer
from apps.installments.models import Installment
from apps.payments.models import Payment
from apps.sales.models import (
    InstallmentSale,
    SaleChecks,
    GuaranteeChecks,
)
from apps.billing.models import Invoice
from apps.organizations.models import Shop

from .models import (
    Contract,
    ShopBankAccount,
    ShopFinancialTransaction,
    SaleDelivery,
)
from .permissions import (
    IsCentralOffice,
    IsShopUser,
)
from .serializers import (
    FinancialCustomerSerializer,
    FinancialCustomerDetailSerializer,
    FinancialSaleSerializer,
    FinancialInstallmentSerializer,
    FinancialSaleCheckSerializer,
    FinancialPaymentSerializer,
    FinancialInvoiceSerializer,
    FinancialContractSerializer,
    FinancialShopBankAccountSerializer,
    FinancialShopSettlementSerializer,
    FinancialShopTransactionSerializer,
    FinancialGuaranteeCheckSerializer,
    FinancialSaleDeliverySerializer,
    FinancialInvoiceSettlementSerializer,
    FinancialShopSettlementTransactionSerializer,
    ShopFinancialContractListSerializer,
)
from .services import FinancialCustomerService, FinancialShopSettlementService
from .contract_pdf import (
    generate_contract_pdf,
    contract_pdf_filename,
)

# Create your views here.


class CentralFinancialCustomersView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request):

        customers = FinancialCustomerService.get_customer_queryset().order_by(
            "-created_at"
        )

        serializer = FinancialCustomerSerializer(
            customers,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialCustomerDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, customer_id):

        customer = FinancialCustomerService.get_customer(
            customer_id,
        )

        if not customer:

            return Response(
                {
                    "error": "Customer not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        data = FinancialCustomerService.build_customer_financial_data(
            customer,
        )

        serializer = FinancialCustomerDetailSerializer(
            data,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialCustomerSalesView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        sales = FinancialCustomerService.get_sales(
            customer,
        )

        serializer = FinancialSaleSerializer(
            sales,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialCustomerInstallmentsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        installments = (
            Installment.objects.filter(
                sale__customer=customer,
            )
            .select_related(
                "sale",
            )
            .order_by(
                "due_date",
                "month_number",
            )
        )

        serializer = FinancialInstallmentSerializer(
            installments,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialCustomerChecksView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        installment_checks = (
            SaleChecks.objects.filter(
                sale__customer=customer,
            )
            .select_related(
                "sale",
                "installment",
                "reviewed_by",
            )
            .order_by(
                "-uploaded_at",
            )
        )

        guarantee_checks = (
            GuaranteeChecks.objects.filter(
                sale__customer=customer,
            )
            .select_related(
                "sale",
                "reviewed_by",
            )
            .order_by(
                "-created_at",
            )
        )

        installment_serializer = FinancialSaleCheckSerializer(
            installment_checks,
            many=True,
            context={
                "request": request,
            },
        )

        guarantee_serializer = FinancialGuaranteeCheckSerializer(
            guarantee_checks,
            many=True,
            context={
                "request": request,
            },
        )

        return Response(
            {
                "installment_checks": installment_serializer.data,
                "guarantee_checks": guarantee_serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CentralFinancialCustomerPaymentsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        payments = (
            Payment.objects.filter(
                Q(
                    installment__sale__customer=customer,
                )
                | Q(
                    invoice__customer=customer,
                )
            )
            .select_related(
                "installment",
                "invoice",
                "paid_by",
            )
            .order_by(
                "-created_at",
            )
            .distinct()
        )

        serializer = FinancialPaymentSerializer(
            payments,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialCustomerInvoicesView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, customer_id):

        customer = get_object_or_404(
            Customer,
            id=customer_id,
        )

        invoices = (
            Invoice.objects.filter(
                customer=customer,
            )
            .select_related(
                "shop",
                "customer",
                "sale",
            )
            .prefetch_related(
                "items",
                "payments",
            )
            .order_by("-created_at")
        )

        serializer = FinancialInvoiceSerializer(
            invoices,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialShopsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request):

        shops = (
            Shop.objects.select_related(
                "owner",
            )
            .prefetch_related(
                "bank_accounts",
            )
            .order_by("name")
        )

        data = []

        for shop in shops:

            data.append(
                {
                    "id": shop.id,  # type: ignore
                    "name": shop.name,
                    "business_license_number": (shop.business_license_number),
                    "phone": shop.phone,
                    "status": shop.status,
                    "owner_name": (
                        f"{shop.owner.first_name} {shop.owner.last_name}".strip()
                        if shop.owner
                        else None
                    ),
                    "bank_accounts": (
                        FinancialShopBankAccountSerializer(
                            shop.bank_accounts.all(),  # type: ignore
                            many=True,
                        ).data
                    ),
                }
            )

        return Response(
            data,
            status=status.HTTP_200_OK,
        )


class CentralShopFinancialTransactionsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, shop_id):

        shop = get_object_or_404(
            Shop,
            id=shop_id,
        )

        transactions = (
            ShopFinancialTransaction.objects.filter(
                shop=shop,
            )
            .select_related(
                "shop",
                "bank_account",
                "created_by",
            )
            .order_by("-transaction_date")
        )

        serializer = FinancialShopTransactionSerializer(
            transactions,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralShopBankAccountsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, shop_id):

        accounts = (
            ShopBankAccount.objects.filter(
                shop_id=shop_id,
            )
            .select_related(
                "shop",
            )
            .order_by(
                "-is_default",
                "-created_at",
            )
        )

        serializer = FinancialShopBankAccountSerializer(
            accounts,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialContractsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request):

        queryset = Contract.objects.select_related(
            "sale",
            "sale__customer",
            "sale__shop",
            "approved_by",
            "issued_by",
        ).order_by("-created_at")

        status_filter = request.query_params.get("status")

        if status_filter:
            queryset = queryset.filter(
                status=status_filter,
            )

        serializer = FinancialContractSerializer(
            queryset,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, contract_id):

        contract = get_object_or_404(
            Contract.objects.select_related(
                "sale",
                "issued_by",
            ),
            id=contract_id,
        )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractApproveView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, customer_id):

        try:
            contract = FinancialCustomerService.approve_contract(
                customer_id=customer_id,
                user=request.user,
            )

        except Customer.DoesNotExist:

            return Response(
                {
                    "error": "Customer not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        except ValueError as exc:

            return Response(
                {
                    "error": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractIssueView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, customer_id):

        try:
            contract = FinancialCustomerService.issue_contract(
                customer_id=customer_id,
                user=request.user,
            )

        except Customer.DoesNotExist:

            return Response(
                {
                    "error": "Customer not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        except ValueError as exc:

            return Response(
                {
                    "error": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractCancelView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, contract_id):

        reason = request.data.get("reason")

        try:
            contract = FinancialCustomerService.cancel_contract(
                contract_id=contract_id,
                user=request.user,
                reason=reason,
            )

        except ValueError as exc:

            if str(exc) == "قرارداد مورد نظر یافت نشد.":

                return Response(
                    {
                        "error": str(exc),
                    },
                    status=status.HTTP_404_NOT_FOUND,
                )

            return Response(
                {
                    "error": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractReactivateView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, contract_id):

        try:
            contract = FinancialCustomerService.reactivate_contract(
                contract_id=contract_id,
                user=request.user,
            )

        except ValueError as exc:

            if str(exc) == "قرارداد مورد نظر یافت نشد.":

                return Response(
                    {
                        "error": str(exc),
                    },
                    status=status.HTTP_404_NOT_FOUND,
                )

            return Response(
                {
                    "error": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractActivationView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def patch(self, request, contract_id):

        if "is_active" not in request.data:

            return Response(
                {"error": "فیلد is_active الزامی است."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        is_active = request.data.get("is_active")

        if not isinstance(is_active, bool):

            return Response(
                {"error": "فیلد is_active باید true یا false باشد."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            contract = FinancialCustomerService.set_contract_activation(
                contract_id=contract_id,
                is_active=is_active,
                user=request.user,
            )

        except ValueError as exc:

            if str(exc) == "قرارداد مورد نظر یافت نشد.":

                return Response(
                    {
                        "error": str(exc),
                    },
                    status=status.HTTP_404_NOT_FOUND,
                )

            return Response(
                {
                    "error": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralContractPDFView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, contract_id):

        contract = get_object_or_404(
            Contract.objects.select_related(
                "sale",
                "sale__customer",
                "sale__shop",
            ),
            id=contract_id,
        )

        if contract.status != Contract.Status.ISSUED:
            return Response(
                {
                    "error": ("فقط قرارداد صادرشده " "امکان دریافت PDF دارد."),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not contract.pdf_file:
            return Response(
                {
                    "error": ("فایل PDF این قرارداد " "روی سرور موجود نیست."),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            pdf_file = contract.pdf_file.open(
                "rb",
            )
        except (FileNotFoundError, OSError):
            return Response(
                {
                    "error": ("فایل PDF قرارداد " "در سرور پیدا نشد."),
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        download = (
            request.query_params.get(
                "download",
            )
            == "1"
        )

        response = FileResponse(
            pdf_file,
            content_type="application/pdf",
        )

        disposition = "attachment" if download else "inline"

        response["Content-Disposition"] = (
            f"{disposition}; " f'filename="{contract_pdf_filename(contract)}"'
        )

        return response


class ShopFinancialContractsView(APIView):
    """
    لیست قراردادهای فروشگاه جاری.

    کاربر فروشگاه فقط قراردادهای فروشگاه‌هایی را می‌بیند
    که مالک یا مدیر آن‌هاست.
    """

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request):

        user = request.user

        contracts = (
            Contract.objects.select_related(
                "sale",
                "sale__customer",
                "sale__shop",
            )
            .filter(
                sale__shop__status="APPROVED",
                sale__shop__owner=user,
            )
            .order_by("-created_at")
        )

        serializer = ShopFinancialContractListSerializer(
            contracts,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopFinancialContractDetailView(APIView):
    """
    مشاهده جزئیات یک قرارداد توسط فروشگاه.
    """

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request, contract_id):

        user = request.user

        contract = (
            Contract.objects.select_related(
                "sale",
                "sale__customer",
                "sale__shop",
                "approved_by",
                "issued_by",
                "cancelled_by",
            )
            .filter(
                id=contract_id,
                sale__shop__status="APPROVED",
            )
            .filter(Q(sale__shop__owner=user) | Q(sale__shop__staff=user))
            .first()
        )

        if not contract:

            return Response(
                {
                    "error": "قرارداد مورد نظر یافت نشد.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = FinancialContractSerializer(
            contract,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopFinancialContractPDFView(APIView):
    """
    دریافت فایل PDF قرارداد توسط فروشگاه.
    """

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request, contract_id):

        user = request.user

        contract = (
            Contract.objects.select_related(
                "sale",
                "sale__shop",
            )
            .filter(
                id=contract_id,
                sale__shop__status="APPROVED",
            )
            .filter(Q(sale__shop__owner=user) | Q(sale__shop__staff=user))
            .first()
        )

        if not contract:

            return Response(
                {
                    "error": "قرارداد مورد نظر یافت نشد.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if not contract.pdf_file:

            return Response(
                {
                    "error": "فایل PDF قرارداد هنوز ایجاد نشده است.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        response = FileResponse(
            contract.pdf_file.open("rb"),
            content_type="application/pdf",
        )

        response["Content-Disposition"] = (
            f'inline; filename="contract-{contract.contract_number}.pdf"'
        )

        return response


class ShopFinancialSettlementsView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request):

        user = request.user

        # فروشگاه‌هایی که کاربر مالک آنهاست
        owned_shop_ids = user.owned_shops.filter(
            status="APPROVED",
        ).values_list(
            "id",
            flat=True,
        )

        transactions = (
            ShopFinancialTransaction.objects.filter(
                shop_id__in=owned_shop_ids,
                transaction_type=ShopFinancialTransaction.TransactionType.PAYMENT,
            )
            .select_related(
                "shop",
                "invoice",
                "bank_account",
                "created_by",
            )
            .order_by(
                "-transaction_date",
                "-created_at",
            )
        )

        transactions = (
            transactions.filter(
                transaction_type=ShopFinancialTransaction.TransactionType.PAYMENT,
            )
            .select_related(
                "shop",
                "invoice",
                "bank_account",
                "created_by",
            )
            .order_by(
                "-transaction_date",
                "-created_at",
            )
            .distinct()
        )

        serializer = FinancialShopSettlementSerializer(
            transactions,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopFinancialSettlementDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request, transaction_id):

        user = request.user

        # ابتدا تراکنش را پیدا می‌کنیم.
        transaction = get_object_or_404(
            ShopFinancialTransaction.objects.select_related(
                "shop",
                "invoice",
                "bank_account",
                "created_by",
            ),
            id=transaction_id,
            transaction_type=ShopFinancialTransaction.TransactionType.PAYMENT,
        )

        # آیا کاربر مالک همین فروشگاه است؟
        is_owner = transaction.shop.owner_id == user.id

        # آیا کاربر مدیر همین فروشگاه است؟
        is_manager = user.managed_shops.filter(
            id=transaction.shop_id,  # type: ignore
            status="APPROVED",
        ).exists()

        if not (is_owner or is_manager):
            return Response(
                {
                    "error": "شما به این تسویه دسترسی ندارید.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = FinancialShopSettlementSerializer(
            transaction,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopSaleDeliveryView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def post(self, request, sale_id):

        sale = get_object_or_404(
            InstallmentSale.objects.select_related(
                "shop",
                "customer",
            ),
            id=sale_id,
        )

        # کاربر باید مالک یا مدیر همان فروشگاه باشد.
        user = request.user

        is_owner = sale.shop.owner_id == user.id

        if not is_owner:
            return Response(
                {
                    "error": "شما به این فروش دسترسی ندارید.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        # فروش لغوشده قابل تحویل نیست.
        if sale.status == InstallmentSale.Status.CANCELLED:
            return Response(
                {
                    "error": "برای فروش لغوشده امکان ثبت تحویل وجود ندارد.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        delivery, created = SaleDelivery.objects.get_or_create(
            sale=sale,
        )

        if not created:

            if delivery.status == SaleDelivery.Status.APPROVED:
                return Response(
                    {
                        "error": "تحویل این فروش قبلاً توسط دفتر مرکزی تأیید شده است.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if delivery.status == SaleDelivery.Status.CANCELLED:
                return Response(
                    {
                        "error": "تحویل این فروش لغو شده است.",
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

        serializer = FinancialSaleDeliverySerializer(
            delivery,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        delivery.delivered_at = serializer.validated_data.get(  # type: ignore
            "delivered_at",
            delivery.delivered_at,
        )

        delivery.description = serializer.validated_data.get(  # type: ignore
            "description",
            delivery.description,
        )

        delivery.delivered_by = user
        delivery.status = SaleDelivery.Status.PENDING

        # چون فروشگاه دوباره اطلاعات تحویل را ارسال کرده،
        # بررسی قبلی در صورت وجود باید از نو انجام شود.
        delivery.reviewed_by = None
        delivery.reviewed_at = None
        delivery.rejection_reason = ""

        delivery.save()

        response_serializer = FinancialSaleDeliverySerializer(
            delivery,
        )

        return Response(
            response_serializer.data,
            status=(status.HTTP_201_CREATED if created else status.HTTP_200_OK),
        )


class ShopSaleDeliveriesView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request):

        user = request.user

        deliveries = (
            SaleDelivery.objects.filter(Q(sale__shop__owner=user))
            .select_related(
                "sale",
                "sale__shop",
                "sale__customer",
                "delivered_by",
                "reviewed_by",
            )
            .order_by("-created_at")
            .distinct()
        )

        serializer = FinancialSaleDeliverySerializer(
            deliveries,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopSaleDeliveryDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request, delivery_id):

        delivery = get_object_or_404(
            SaleDelivery.objects.select_related(
                "sale",
                "sale__shop",
                "sale__customer",
                "delivered_by",
                "reviewed_by",
            ),
            id=delivery_id,
        )

        user = request.user

        is_owner = delivery.sale.shop.owner_id == user.id

        is_manager = delivery.sale.shop in user.managed_shops.all()

        if not (is_owner or is_manager):
            return Response(
                {
                    "error": "شما به این تحویل دسترسی ندارید.",
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = FinancialSaleDeliverySerializer(
            delivery,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopAvailableSalesForDeliveryView(APIView):
    """
    لیست فروش‌هایی که کاربر فروشگاه می‌تواند برای ثبت تحویل انتخاب کند.

    فروش قابل انتخاب است اگر:
    - فروشگاه APPROVED باشد.
    - کاربر مالک یا مدیر فروشگاه باشد.
    - وضعیت فروش ACTIVE باشد.
    - وضعیت تحویل PENDING باشد.
    - و:
        1. هنوز SaleDelivery برای فروش ایجاد نشده باشد؛ یا
        2. درخواست قبلی تحویل REJECTED شده باشد.

    اگر SaleDelivery تایید شده باشد، فروش دیگر در این لیست نمایش داده نمی‌شود.
    اگر SaleDelivery در انتظار بررسی باشد، فروش دیگر در این لیست نمایش داده نمی‌شود.
    """

    permission_classes = [
        IsAuthenticated,
        IsShopUser,
    ]

    def get(self, request):

        user = request.user

        sales = (
            InstallmentSale.objects.select_related(
                "shop",
                "customer",
                "plan",
            )
            .filter(
                shop__status="APPROVED",
                shop__owner=user,
                status=InstallmentSale.Status.ACTIVE,
                delivery_status=InstallmentSale.DeliveryStatus.PENDING,
            )
            .filter(
                Q(delivery__isnull=True)
                | Q(delivery__status=SaleDelivery.Status.REJECTED)
            )
            .order_by("-created_at")
        )

        managed_sales = (
            InstallmentSale.objects.select_related(
                "shop",
                "customer",
                "plan",
            )
            .filter(
                shop__status="APPROVED",
                shop__staff=user,
                status=InstallmentSale.Status.ACTIVE,
                delivery_status=InstallmentSale.DeliveryStatus.PENDING,
            )
            .filter(
                Q(delivery__isnull=True)
                | Q(delivery__status=SaleDelivery.Status.REJECTED)
            )
        )

        sales = (sales | managed_sales).distinct().order_by("-created_at")

        data = []

        for sale in sales:
            data.append(
                {
                    "id": sale.id,  # type: ignore
                    "customer": {
                        "id": sale.customer.id,
                        "name": sale.customer.full_name,
                    },
                    "shop": {
                        "id": sale.shop.id,
                        "name": sale.shop.name,
                    },
                    "total_amount": sale.total_amount,
                    "down_payment": sale.down_payment,
                    "principal_amount": sale.principal_amount,
                    "months": sale.months,
                    "monthly_payment": sale.monthly_payment,
                    "paid_installments": sale.paid_installments,
                    "status": sale.status,
                    "delivery_status": sale.delivery_status,
                    "created_at": sale.created_at,
                }
            )

        return Response(
            data,
            status=status.HTTP_200_OK,
        )


# ==========================================================
# Financial Deliveries
# ==========================================================


class CentralFinancialDeliveriesView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request):

        deliveries = SaleDelivery.objects.select_related(
            "sale",
            "sale__shop",
            "sale__customer",
            "delivered_by",
            "reviewed_by",
        ).order_by("-created_at")

        status_filter = request.query_params.get("status")
        shop_id = request.query_params.get("shop_id")
        customer_id = request.query_params.get("customer_id")
        sale_id = request.query_params.get("sale_id")

        if status_filter:
            deliveries = deliveries.filter(
                status=status_filter,
            )

        if shop_id:
            deliveries = deliveries.filter(
                sale__shop_id=shop_id,
            )

        if customer_id:
            deliveries = deliveries.filter(
                sale__customer_id=customer_id,
            )

        if sale_id:
            deliveries = deliveries.filter(
                sale_id=sale_id,
            )

        serializer = FinancialSaleDeliverySerializer(
            deliveries,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialDeliveryDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, delivery_id):

        delivery = get_object_or_404(
            SaleDelivery.objects.select_related(
                "sale",
                "sale__shop",
                "sale__customer",
                "delivered_by",
                "reviewed_by",
            ),
            id=delivery_id,
        )

        serializer = FinancialSaleDeliverySerializer(
            delivery,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialDeliveryApproveView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, delivery_id):

        delivery = get_object_or_404(
            SaleDelivery.objects.select_related(
                "sale",
            ),
            id=delivery_id,
        )

        if delivery.status == SaleDelivery.Status.APPROVED:
            return Response(
                {
                    "error": "این تحویل قبلاً تأیید شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if delivery.status == SaleDelivery.Status.CANCELLED:
            return Response(
                {
                    "error": "تحویل لغو شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not delivery.delivered_at:
            return Response(
                {
                    "error": "زمان تحویل ثبت نشده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        delivery.status = SaleDelivery.Status.APPROVED
        delivery.reviewed_by = request.user
        delivery.reviewed_at = timezone.now()
        delivery.rejection_reason = ""

        delivery.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        # هماهنگ‌سازی فیلدهای قدیمی InstallmentSale
        sale = delivery.sale

        sale.delivery_status = InstallmentSale.DeliveryStatus.DELIVERED
        sale.delivered_at = delivery.delivered_at
        sale.delivered_by = delivery.delivered_by
        sale.delivery_note = delivery.description

        sale.save(
            update_fields=[
                "delivery_status",
                "delivered_at",
                "delivered_by",
                "delivery_note",
                "updated_at",
            ],
        )

        serializer = FinancialSaleDeliverySerializer(
            delivery,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialDeliveryRejectView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, delivery_id):

        delivery = get_object_or_404(
            SaleDelivery,
            id=delivery_id,
        )

        if delivery.status == SaleDelivery.Status.APPROVED:
            return Response(
                {
                    "error": "تحویل تأییدشده قابل رد کردن نیست.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if delivery.status == SaleDelivery.Status.CANCELLED:
            return Response(
                {
                    "error": "تحویل لغو شده است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        reason = request.data.get(
            "reason",
        )

        if not reason:
            return Response(
                {
                    "error": "دلیل رد کردن تحویل الزامی است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        delivery.status = SaleDelivery.Status.REJECTED
        delivery.reviewed_by = request.user
        delivery.reviewed_at = timezone.now()
        delivery.rejection_reason = str(reason)

        delivery.save(
            update_fields=[
                "status",
                "reviewed_by",
                "reviewed_at",
                "rejection_reason",
                "updated_at",
            ],
        )

        # در صورت رد، وضعیت قدیمی فروش را به PENDING برمی‌گردانیم.
        sale = delivery.sale

        sale.delivery_status = InstallmentSale.DeliveryStatus.PENDING
        sale.delivered_at = None
        sale.delivered_by = None
        sale.delivery_note = ""

        sale.save(
            update_fields=[
                "delivery_status",
                "delivered_at",
                "delivered_by",
                "delivery_note",
                "updated_at",
            ],
        )

        serializer = FinancialSaleDeliverySerializer(
            delivery,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialShopInvoicesView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request):

        shop_id = request.query_params.get("shop_id")
        status_filter = request.query_params.get("status")

        invoices = FinancialShopSettlementService.get_shop_invoices(
            shop_id=shop_id,
            status=status_filter,
        )

        serializer = FinancialInvoiceSettlementSerializer(
            invoices,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialShopInvoiceDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def get(self, request, invoice_id):

        invoice = get_object_or_404(
            Invoice.objects.select_related(
                "shop",
                "customer",
                "sale",
            ).prefetch_related(
                "items",
                "shop_financial_transactions",
            ),
            id=invoice_id,
        )

        serializer = FinancialInvoiceSettlementSerializer(
            invoice,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class CentralFinancialShopInvoiceSettleView(APIView):

    permission_classes = [
        IsAuthenticated,
        IsCentralOffice,
    ]

    def post(self, request, invoice_id):

        bank_account_id = request.data.get(
            "bank_account_id",
        )

        tracking_number = request.data.get(
            "tracking_number",
            "",
        )

        description = request.data.get(
            "description",
            "",
        )

        if not bank_account_id:
            return Response(
                {
                    "error": "انتخاب حساب بانکی فروشگاه الزامی است.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:

            financial_transaction = FinancialShopSettlementService.settle_invoice(
                invoice_id=invoice_id,
                bank_account_id=bank_account_id,
                user=request.user,
                tracking_number=tracking_number,
                description=description,
            )

        except Invoice.DoesNotExist:

            return Response(
                {
                    "error": "فاکتور مورد نظر پیدا نشد.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        except ValueError as exc:

            return Response(
                {
                    "error": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = FinancialShopSettlementTransactionSerializer(
            financial_transaction,
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )
