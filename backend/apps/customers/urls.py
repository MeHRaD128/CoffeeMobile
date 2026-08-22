from django.urls import path
from .views import (
    ShopCustomerView,
    ShopCustomerDetailView,
    ShopCustomerDocumentsView,
    ShopCustomerFinancialProfileView,
    ShopCustomerGuaranteeChecksView,
    ShopCustomerGuaranteeCheckDeleteView,
)

urlpatterns = [
    path("shop/customers/", ShopCustomerView.as_view(), name="shop-customers"),
    path(
        "shop/customers/<int:customer_id>/",
        ShopCustomerDetailView.as_view(),
        name="shop-customer-detail",
    ),
    path(
        "shop/customers/<int:customer_id>/documents/",
        ShopCustomerDocumentsView.as_view(),
        name="shop-customer-documents",
    ),
    path(
        "shop/customers/<int:customer_id>/financial-profile/",
        ShopCustomerFinancialProfileView.as_view(),
        name="shop-customer-financial-profile",
    ),
    path(
        "shop/customers/<int:customer_id>/guarantee-checks/",
        ShopCustomerGuaranteeChecksView.as_view(),
        name="shop-customer-guarantee-checks",
    ),
    path(
        "shop/customers/<int:customer_id>/guarantee-checks/<int:check_id>/",
        ShopCustomerGuaranteeCheckDeleteView.as_view(),
        name="shop-customer-guarantee-check-delete",
    ),
]
