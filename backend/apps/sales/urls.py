from django.urls import path

from .views import (
    InstallmentSaleCreateView,
    ShopCustomerInstallmentsView,
    InstallmentPaymentView,
    ShopDashboardView,
    DashboardRecentActivitiesView,
    SaleChecksView,
    PendingSaleChecksView,
    SaleCheckReviewView,
    ShopFinancingPlansView,
    SaleChecksCreateView,
    SaleChecksListView,
    SaleCheckUpdateView,
    SaleCheckDeleteView,
)

urlpatterns = [
    path(
        "installment-sales/",
        InstallmentSaleCreateView.as_view(),
    ),
    path(
        "customers/<int:customer_id>/installments/",
        ShopCustomerInstallmentsView.as_view(),
    ),
    path(
        "installments/<int:installment_id>/pay/",
        InstallmentPaymentView.as_view(),
    ),
    path(
        "stats-dashboard/",
        ShopDashboardView.as_view(),
        name="shop-dashboard",
    ),
    path(
        "dashboard/recent-activities/",
        DashboardRecentActivitiesView.as_view(),
    ),
    # =========================
    # SHOP CHECKS
    # =========================
    # ثبت چک
    path(
        "checks/",
        SaleChecksCreateView.as_view(),
        name="sale-check-create",
    ),
    # لیست چک های یک فروش
    path(
        "sales/<int:sale_id>/checks/",
        SaleChecksListView.as_view(),
        name="sale-check-list",
    ),
    # ویرایش چک رد شده
    path(
        "checks/<int:check_id>/update/",
        SaleCheckUpdateView.as_view(),
        name="sale-check-update",
    ),
    # حذف چک
    path(
        "checks/<int:check_id>/delete/",
        SaleCheckDeleteView.as_view(),
        name="sale-check-delete",
    ),
    # =========================
    # CENTRAL OFFICE
    # =========================
    path(
        "checks/pending/",
        PendingSaleChecksView.as_view(),
        name="pending-sale-checks",
    ),
    path(
        "checks/<int:check_id>/review/",
        SaleCheckReviewView.as_view(),
        name="sale-check-review",
    ),
    path(
        "financing-plans/",
        ShopFinancingPlansView.as_view(),
        name="shop-financing-plans",
    ),
]
