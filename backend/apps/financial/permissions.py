from rest_framework.permissions import BasePermission
from rest_framework.request import Request
from rest_framework.views import APIView


class IsCentralOffice(BasePermission):
    """
    دسترسی مخصوص کاربران دفتر مرکزی.
    """

    message = "شما دسترسی به بخش دفتر مرکزی را ندارید."

    def has_permission(  # type: ignore
        self,
        request: Request,
        view: APIView,
    ) -> bool:

        user = request.user

        if not user.is_authenticated:
            return False

        return user.role in [
            "SUPER_ADMIN",
            "CENTRAL_MANAGER",
            "FINANCE",
        ]


class IsShopUser(BasePermission):
    """
    دسترسی مخصوص کاربران فروشگاه.
    """

    message = "شما دسترسی به بخش فروشگاه را ندارید."

    def has_permission(  # type: ignore
        self,
        request: Request,
        view: APIView,
    ) -> bool:
        user = request.user

        if not user.is_authenticated:
            return False

        if user.is_superuser:
            return True

        return (
            user.owned_shops.filter(
                status="APPROVED",
            ).exists()
            or user.managed_shops.filter(
                status="APPROVED",
            ).exists()
        )
