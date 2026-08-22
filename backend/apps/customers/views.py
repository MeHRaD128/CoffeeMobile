from django.shortcuts import render
from django.shortcuts import get_object_or_404
from django.db.models import Prefetch
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from .models import Customer
from .serializers import (
    ShopCustomerCreateSerializer,
    ShopCustomerListSerializer,
    ShopCustomerDetailSerializer,
    CustomerDocumentSerializer,
)
from apps.accounts.permissions import (
    IsShopOwner,
    IsShopStaff,
)
from apps.sales.models import InstallmentSale, GuaranteeChecks
from apps.sales.serializers import GuaranteeChecksSerializer
from .services.financial_profile import FinancialProfileService
from .financial_serializers import CustomerFinancialProfileSerializer

# Create your views here.


class ShopCustomerView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get_shop(self, user):

        return user.owned_shops.filter(status="APPROVED").first()

    def get(self, request):

        shop = self.get_shop(request.user)

        if not shop:
            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        customers = (
            Customer.objects.filter(
                shop=shop,
            )
            .select_related("credit_profile")
            .prefetch_related(
                Prefetch(
                    "installment_sales",
                    queryset=InstallmentSale.objects.order_by("-created_at"),
                    to_attr="prefetched_installment_sales",
                )
            )
            .order_by("-created_at")
        )

        serializer = ShopCustomerListSerializer(
            customers,
            many=True,
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    def post(self, request):

        if request.user.role not in [
            "SHOP_OWNER",
            "SHOP_STAFF",
        ]:

            return Response(
                {"error": "Permission denied"},
                status=status.HTTP_403_FORBIDDEN,
            )

        shop = self.get_shop(request.user)

        if not shop:

            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = ShopCustomerCreateSerializer(
            data=request.data,
            context={
                "request": request,
                "shop": shop,
            },
        )

        serializer.is_valid(
            raise_exception=True,
        )

        customer = serializer.save(
            shop=shop,
        )

        return Response(
            {
                "message": "Customer created successfully",
                "customer": ShopCustomerListSerializer(customer).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ShopCustomerDetailView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get_shop(self, user):

        shop = user.owned_shops.filter(
            status="APPROVED",
        ).first()

        if shop:
            return shop

        shop = user.managed_shops.filter(
            status="APPROVED",
        ).first()

        return shop

    def get(self, request, customer_id):

        shop = self.get_shop(request.user)

        if not shop:

            return Response(
                {"error": "Shop not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        customer = get_object_or_404(
            Customer.objects.select_related("credit_profile"),
            id=customer_id,
            shop=shop,
        )

        serializer = ShopCustomerDetailSerializer(customer)

        return Response(serializer.data)


class ShopCustomerDocumentsView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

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

        customer = get_object_or_404(
            Customer,
            id=customer_id,
            shop=shop,
        )

        documents = customer.documents.all()  # type: ignore

        serializer = CustomerDocumentSerializer(
            documents,
            many=True,
            context={
                "request": request,
            },
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopCustomerFinancialProfileView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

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
                {
                    "error": "Shop not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        customer = get_object_or_404(
            Customer.objects.select_related(
                "credit_profile",
            ),
            id=customer_id,
            shop=shop,
        )

        data = FinancialProfileService.build(customer)

        serializer = CustomerFinancialProfileSerializer(data)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )


class ShopCustomerGuaranteeChecksView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get_shop(self, user):

        shop = user.owned_shops.filter(
            status="APPROVED",
        ).first()

        if shop:
            return shop

        return user.managed_shops.filter(
            status="APPROVED",
        ).first()

    def post(self, request, customer_id):

        shop = self.get_shop(request.user)

        if not shop:

            return Response(
                {
                    "error": "Shop not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        customer = get_object_or_404(
            Customer,
            id=customer_id,
            shop=shop,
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

        serializer = GuaranteeChecksSerializer(
            data=request.data,
        )

        serializer.is_valid(
            raise_exception=True,
        )

        guarantee_check = serializer.save(
            sale=sale,
        )

        return Response(
            GuaranteeChecksSerializer(
                guarantee_check,
                context={
                    "request": request,
                },
            ).data,
            status=status.HTTP_201_CREATED,
        )

    def get(self, request, customer_id):

        shop = self.get_shop(request.user)

        if not shop:

            return Response(
                {
                    "error": "Shop not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        customer = get_object_or_404(
            Customer,
            id=customer_id,
            shop=shop,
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

        guarantee_checks = sale.guarantee_checks.all().order_by(  # type: ignore
            "-created_at",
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


class ShopCustomerGuaranteeCheckDeleteView(APIView):

    permission_classes = [
        IsAuthenticated,
    ]

    def get_shop(self, user):

        return user.owned_shops.filter(
            status="APPROVED",
        ).first()

    def delete(self, request, customer_id, check_id):

        shop = self.get_shop(request.user)

        if not shop:
            return Response(
                {
                    "error": "Shop not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        check = get_object_or_404(
            GuaranteeChecks.objects.select_related(
                "sale",
                "sale__customer",
            ),
            id=check_id,
            sale__customer__id=customer_id,
            sale__shop=shop,
        )

        if check.status != GuaranteeChecks.Status.REJECTED:
            return Response(
                {
                    "error": "تنها چک‌های تضمینِ ردشده قابل حذف هستند.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        check.delete()

        return Response(
            {
                "success": True,
                "message": "Guarantee check deleted successfully",
            },
            status=status.HTTP_200_OK,
        )
