from rest_framework.permissions import BasePermission


class IsCentralOfficeStaff(BasePermission):

    message = "شما اجازه دسترسی به پنل دفتر مرکزی را ندارید."

    def has_permission(self, request, view): # type: ignore

        return (
            request.user
            and request.user.is_authenticated
            and request.user.role
            in [
                "SUPER_ADMIN",
                "CENTRAL_MANAGER",
                "FINANCE",
            ]
        )
