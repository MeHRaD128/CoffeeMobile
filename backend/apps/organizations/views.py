from rest_framework.views import APIView
from rest_framework import status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Shop
from .serializers import (
    ShopProfileSerializer,
    ShopDetailSerializer,
)


class ShopProfileStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        shop = Shop.objects.filter(owner=request.user).first()

        if shop is None:
            return Response(
                {
                    "has_shop": False,
                    "status": "NOT_CREATED",
                    "shop": None,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {
                "has_shop": True,
                "status": shop.status,
                "shop": ShopDetailSerializer(shop).data,
            },
            status=status.HTTP_200_OK,
        )


class ShopProfileCompleteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        shop = Shop.objects.filter(owner=request.user).first()

        # ---------------------------------
        # Shop جدید
        # ---------------------------------

        if shop is None:
            serializer = ShopProfileSerializer(
                data=request.data,
                context={
                    "request": request,
                },
            )

            serializer.is_valid(
                raise_exception=True,
            )

            shop = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "اطلاعات فروشگاه با موفقیت ثبت شد.",
                    "shop": ShopDetailSerializer(shop).data,
                },
                status=status.HTTP_201_CREATED,
            )

        # ---------------------------------
        # Shop موجود ولی رد شده
        # ---------------------------------

        if shop.status == Shop.Status.REJECTED:
            serializer = ShopProfileSerializer(
                shop,
                data=request.data,
                context={
                    "request": request,
                },
            )

            serializer.is_valid(
                raise_exception=True,
            )

            shop = serializer.save()

            return Response(
                {
                    "success": True,
                    "message": "اطلاعات فروشگاه اصلاح و مجدداً برای بررسی ارسال شد.",
                    "shop": ShopDetailSerializer(shop).data,
                },
                status=status.HTTP_200_OK,
            )

        # ---------------------------------
        # Shop در انتظار بررسی
        # ---------------------------------

        if shop.status == Shop.Status.PENDING:
            return Response(
                {
                    "error": "درخواست فروشگاه شما در حال حاضر در انتظار بررسی است.",
                    "status": shop.status,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ---------------------------------
        # Shop تأیید شده
        # ---------------------------------

        if shop.status == Shop.Status.APPROVED:
            return Response(
                {
                    "error": "فروشگاه شما قبلاً تأیید شده است.",
                    "status": shop.status,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ---------------------------------
        # Shop معلق
        # ---------------------------------

        if shop.status == Shop.Status.SUSPENDED:
            return Response(
                {
                    "error": "فروشگاه شما در حال حاضر معلق است.",
                    "status": shop.status,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {
                "error": "وضعیت فعلی فروشگاه اجازه این عملیات را نمی‌دهد.",
                "status": shop.status,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
