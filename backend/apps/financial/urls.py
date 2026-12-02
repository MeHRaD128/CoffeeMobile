from django.urls import path

from .views import (
    CentralFinancialCustomersView,
    CentralFinancialCustomerDetailView,
    CentralFinancialCustomerSalesView,
    CentralFinancialCustomerInstallmentsView,
    CentralFinancialCustomerChecksView,
    CentralFinancialCustomerPaymentsView,
    CentralFinancialCustomerInvoicesView,
    CentralFinancialShopsView,
    CentralShopFinancialTransactionsView,
    CentralShopBankAccountsView,
    CentralContractDetailView,
    CentralContractIssueView,
    CentralContractCancelView,
    CentralContractApproveView,
    CentralFinancialContractsView,
    CentralContractReactivateView,
    CentralContractActivationView,
    CentralContractPDFView,
    ShopSaleDeliveryView,
    ShopSaleDeliveriesView,
    ShopSaleDeliveryDetailView,
    ShopAvailableSalesForDeliveryView,
    CentralFinancialDeliveriesView,
    CentralFinancialDeliveryDetailView,
    CentralFinancialDeliveryApproveView,
    CentralFinancialDeliveryRejectView,
    CentralFinancialShopInvoicesView,
    CentralFinancialShopInvoiceDetailView,
    CentralFinancialShopInvoiceSettleView,
    ShopFinancialSettlementsView,
    ShopFinancialSettlementDetailView,
    ShopFinancialContractsView,
    ShopFinancialContractDetailView,
    ShopFinancialContractPDFView,
)

urlpatterns = [
    # ==========================================================
    # Financial Customers
    # ==========================================================
    path(
        "central/customers/",
        CentralFinancialCustomersView.as_view(),
        name="central-financial-customers",
    ),
    path(
        "central/customers/<int:customer_id>/",
        CentralFinancialCustomerDetailView.as_view(),
        name="central-financial-customer-detail",
    ),
    path(
        "central/customers/<int:customer_id>/sales/",
        CentralFinancialCustomerSalesView.as_view(),
        name="central-financial-customer-sales",
    ),
    path(
        "central/customers/<int:customer_id>/installments/",
        CentralFinancialCustomerInstallmentsView.as_view(),
        name="central-financial-customer-installments",
    ),
    path(
        "central/customers/<int:customer_id>/checks/",
        CentralFinancialCustomerChecksView.as_view(),
        name="central-financial-customer-checks",
    ),
    path(
        "central/customers/<int:customer_id>/payments/",
        CentralFinancialCustomerPaymentsView.as_view(),
        name="central-financial-customer-payments",
    ),
    path(
        "central/customers/<int:customer_id>/invoices/",
        CentralFinancialCustomerInvoicesView.as_view(),
        name="central-financial-customer-invoices",
    ),
    # ==========================================================
    # Financial Shops
    # ==========================================================
    path(
        "central/shops/",
        CentralFinancialShopsView.as_view(),
        name="central-financial-shops",
    ),
    path(
        "central/shops/<int:shop_id>/transactions/",
        CentralShopFinancialTransactionsView.as_view(),
        name="central-shop-financial-transactions",
    ),
    path(
        "central/shops/<int:shop_id>/bank-accounts/",
        CentralShopBankAccountsView.as_view(),
        name="central-shop-bank-accounts",
    ),
    # ==========================================================
    # Financial Contracts
    # ==========================================================
    path(
        "central/contracts/",
        CentralFinancialContractsView.as_view(),
        name="central-financial-contracts",
    ),
    path(
        "central/contracts/<int:contract_id>/",
        CentralContractDetailView.as_view(),
        name="central-contract-detail",
    ),
    path(
        "central/contracts/approve/<int:customer_id>/",
        CentralContractApproveView.as_view(),
        name="central-contract-approve",
    ),
    path(
        "central/contracts/issue/<int:customer_id>/",
        CentralContractIssueView.as_view(),
        name="central-contract-issue",
    ),
    path(
        "central/contracts/<int:contract_id>/cancel/",
        CentralContractCancelView.as_view(),
        name="central-contract-cancel",
    ),
    path(
        "central/contracts/<int:contract_id>/reactivate/",
        CentralContractReactivateView.as_view(),
        name="central-contract-reactivate",
    ),
    path(
        "central/contracts/<int:contract_id>/activation/",
        CentralContractActivationView.as_view(),
        name="central-contract-activation",
    ),
    path(
        "central/contracts/<int:contract_id>/pdf/",
        CentralContractPDFView.as_view(),
        name="central-contract-pdf",
    ),
    # ==========================================================
    # Shop Financial Settlements
    # ==========================================================
    path(
        "shop/settlements/",
        ShopFinancialSettlementsView.as_view(),
        name="shop-financial-settlements",
    ),
    path(
        "shop/settlements/<int:transaction_id>/",
        ShopFinancialSettlementDetailView.as_view(),
        name="shop-financial-settlement-detail",
    ),
    # ==========================================================
    # Shop Financial Contracts
    # ==========================================================
    path(
        "shop/contracts/",
        ShopFinancialContractsView.as_view(),
        name="shop-financial-contracts",
    ),
    path(
        "shop/contracts/<int:contract_id>/",
        ShopFinancialContractDetailView.as_view(),
        name="shop-financial-contract-detail",
    ),
    path(
        "shop/contracts/<int:contract_id>/pdf/",
        ShopFinancialContractPDFView.as_view(),
        name="shop-financial-contract-pdf",
    ),
    # ==========================================================
    # Shop Sale Deliveries
    # ==========================================================
    path(
        "shop/sales/<int:sale_id>/delivery/",
        ShopSaleDeliveryView.as_view(),
        name="shop-sale-delivery",
    ),
    path(
        "shop/deliveries/",
        ShopSaleDeliveriesView.as_view(),
        name="shop-sale-deliveries",
    ),
    path(
        "shop/deliveries/<int:delivery_id>/",
        ShopSaleDeliveryDetailView.as_view(),
        name="shop-sale-delivery-detail",
    ),
    path(
        "shop/sales/available-for-delivery/",
        ShopAvailableSalesForDeliveryView.as_view(),
        name="shop-available-sales-for-delivery",
    ),
    # ==========================================================
    # Central Sale Deliveries
    # ==========================================================
    path(
        "central/deliveries/",
        CentralFinancialDeliveriesView.as_view(),
        name="central-financial-deliveries",
    ),
    path(
        "central/deliveries/<int:delivery_id>/",
        CentralFinancialDeliveryDetailView.as_view(),
        name="central-financial-delivery-detail",
    ),
    path(
        "central/deliveries/<int:delivery_id>/approve/",
        CentralFinancialDeliveryApproveView.as_view(),
        name="central-financial-delivery-approve",
    ),
    path(
        "central/deliveries/<int:delivery_id>/reject/",
        CentralFinancialDeliveryRejectView.as_view(),
        name="central-financial-delivery-reject",
    ),
    # ==========================================================
    # Shop Invoice Settlements
    # ==========================================================
    path(
        "central/shop-invoices/",
        CentralFinancialShopInvoicesView.as_view(),
        name="central-financial-shop-invoices",
    ),
    path(
        "central/shop-invoices/<int:invoice_id>/",
        CentralFinancialShopInvoiceDetailView.as_view(),
        name="central-financial-shop-invoice-detail",
    ),
    path(
        "central/shop-invoices/<int:invoice_id>/settle/",
        CentralFinancialShopInvoiceSettleView.as_view(),
        name="central-financial-shop-invoice-settle",
    ),
]
