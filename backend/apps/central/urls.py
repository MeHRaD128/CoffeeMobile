from django.urls import path
from .views import (
    CentralDashboardView,
    # Shops
    CentralShopListView,
    CentralShopDetailView,
    CentralShopApproveView,
    CentralShopRejectView,
    CentralShopSuspendView,
    CentralShopActivateView,
    # Customers
    CentralCustomerListView,
    CentralCustomerDetailView,
    CentralCustomerDocumentsView,
    CentralCustomerApproveView,
    CentralCustomerRejectView,
    CentralCustomerSuspendView,
    CentralCustomerActivateView,
    CentralCustomerBlockView,
    CentralCustomerUnblockView,
    CentralCustomerDocumentApproveView,
    CentralCustomerDocumentRejectView,
    # Financing Plan
    CentralFinancingPlanListView,
    CentralFinancingPlanDetailView,
    CentralFinancingPlanToggleView,
    CentralShopFinancingPlansView,
    CentralShopFinancingPlanRemoveView,
    # Customer Financial Profile
    CentralCustomerFinancialProfileView,
    # Customers Checks
    CentralSaleChecksView,
    CentralApproveSaleCheckView,
    CentralRejectSaleCheckView,
    # Guarantee Checks
    CentralCustomerGuaranteeChecksView,
    CentralApproveGuaranteeCheckView,
    CentralRejectGuaranteeCheckView,
)

urlpatterns = [
    # =========================
    # CENTRAL DASHBOARD
    # =========================
    path(
        "dashboard/",
        CentralDashboardView.as_view(),
        name="central-dashboard",
    ),
    # =========================
    # SHOP MANAGEMENT
    # =========================
    path(
        "shops/",
        CentralShopListView.as_view(),
        name="central-shop-list",
    ),
    path(
        "shops/<int:shop_id>/",
        CentralShopDetailView.as_view(),
        name="central-shop-detail",
    ),
    path(
        "shops/<int:shop_id>/approve/",
        CentralShopApproveView.as_view(),
        name="central-shop-approve",
    ),
    path(
        "shops/<int:shop_id>/reject/",
        CentralShopRejectView.as_view(),
        name="central-shop-reject",
    ),
    path(
        "shops/<int:shop_id>/suspend/",
        CentralShopSuspendView.as_view(),
        name="central-shop-suspend",
    ),
    path(
        "shops/<int:shop_id>/activate/",
        CentralShopActivateView.as_view(),
        name="central-shop-activate",
    ),
    # =========================
    # CUSTOMER MANAGEMENT
    # =========================
    path(
        "customers/",
        CentralCustomerListView.as_view(),
        name="central-customer-list",
    ),
    path(
        "customers/<int:customer_id>/",
        CentralCustomerDetailView.as_view(),
        name="central-customer-detail",
    ),
    path(
        "customers/<int:customer_id>/approve/",
        CentralCustomerApproveView.as_view(),
        name="central-customer-approve",
    ),
    path(
        "customers/<int:customer_id>/reject/",
        CentralCustomerRejectView.as_view(),
        name="central-customer-reject",
    ),
    path(
        "customers/<int:customer_id>/suspend/",
        CentralCustomerSuspendView.as_view(),
        name="central-customer-suspend",
    ),
    path(
        "customers/<int:customer_id>/activate/",
        CentralCustomerActivateView.as_view(),
        name="central-customer-activate",
    ),
    path(
        "customers/<int:customer_id>/block/",
        CentralCustomerBlockView.as_view(),
        name="central-customer-block",
    ),
    path(
        "customers/<int:customer_id>/unblock/",
        CentralCustomerUnblockView.as_view(),
        name="central-customer-unblock",
    ),
    path(
        "customers/<int:customer_id>/financial-profile/",
        CentralCustomerFinancialProfileView.as_view(),
        name="central-customer-financial-profile",
    ),
    # =========================
    # CUSTOMER DOCUMENT MANAGEMENT
    # =========================
    path(
        "customers/<int:customer_id>/documents/",
        CentralCustomerDocumentsView.as_view(),
        name="central-customer-documents",
    ),
    path(
        "customers/<int:customer_id>/documents/<int:document_id>/approve/",
        CentralCustomerDocumentApproveView.as_view(),
        name="central-customer-document-approve",
    ),
    path(
        "customers/<int:customer_id>/documents/<int:document_id>/reject/",
        CentralCustomerDocumentRejectView.as_view(),
        name="central-customer-document-reject",
    ),
    # =========================
    # FINANCING PLANS
    # =========================
    path(
        "financing-plans/",
        CentralFinancingPlanListView.as_view(),
        name="central-financing-plan-list",
    ),
    path(
        "financing-plans/<int:plan_id>/",
        CentralFinancingPlanDetailView.as_view(),
        name="central-financing-plan-detail",
    ),
    path(
        "financing-plans/<int:plan_id>/toggle/",
        CentralFinancingPlanToggleView.as_view(),
        name="central-financing-plan-toggle",
    ),
    # =========================
    # SHOP FINANCING PLANS
    # =========================
    path(
        "shops/<int:shop_id>/financing-plans/",
        CentralShopFinancingPlansView.as_view(),
        name="central-shop-financing-plans",
    ),
    path(
        "shops/<int:shop_id>/financing-plans/<int:plan_id>/remove/",
        CentralShopFinancingPlanRemoveView.as_view(),
        name="central-shop-financing-plan-remove",
    ),
    # =========================
    # SALE CHECK MANAGEMENT
    # =========================
    path(
        "installment-sales/<int:sale_id>/checks/",
        CentralSaleChecksView.as_view(),
        name="central-sale-checks",
    ),
    path(
        "checks/<int:check_id>/approve/",
        CentralApproveSaleCheckView.as_view(),
        name="central-check-approve",
    ),
    path(
        "checks/<int:check_id>/reject/",
        CentralRejectSaleCheckView.as_view(),
        name="central-check-reject",
    ),
    # =========================
    # Guarantee Checks
    # =========================
    path(
        "customers/<int:customer_id>/guarantee-checks/",
        CentralCustomerGuaranteeChecksView.as_view(),
        name="central-customer-guarantee-checks",
    ),
    path(
        "customers/guarantee-checks/<int:check_id>/approve/",
        CentralApproveGuaranteeCheckView.as_view(),
        name="central-guarantee-check-approve",
    ),
    path(
        "customers/guarantee-checks/<int:check_id>/reject/",
        CentralRejectGuaranteeCheckView.as_view(),
        name="central-guarantee-check-reject",
    ),
]
