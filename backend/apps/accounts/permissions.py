from rest_framework.permissions import BasePermission


class HasRole(BasePermission):

    allowed_roles = []

    def has_permission(self, request, view):  # type: ignore

        if not request.user.is_authenticated:
            return False

        return request.user.role in self.allowed_roles


class IsSuperAdmin(HasRole):

    allowed_roles = ["SUPER_ADMIN"]


class IsCentralManager(HasRole):

    allowed_roles = ["SUPER_ADMIN", "CENTRAL_MANAGER"]


class IsFinance(HasRole):

    allowed_roles = ["SUPER_ADMIN", "CENTRAL_MANAGER", "FINANCE"]


class IsShopOwner(HasRole):

    allowed_roles = ["SHOP_OWNER"]


class IsShopStaff(HasRole):

    allowed_roles = ["SHOP_STAFF"]


class IsCustomer(HasRole):

    allowed_roles = ["CUSTOMER"]


class IsManagerOrAdmin(HasRole):

    allowed_roles = ["SUPER_ADMIN", "CENTRAL_MANAGER"]


class IsCatalogManager(HasRole):

    allowed_roles = [
        "SUPER_ADMIN",
        "CENTRAL_MANAGER",
    ]
