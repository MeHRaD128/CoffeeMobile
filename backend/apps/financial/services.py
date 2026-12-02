from django.utils import timezone
from decimal import Decimal
from django.core.files.base import ContentFile
from django.db import transaction
from django.db.models import Sum
from apps.billing.models import Invoice
from apps.customers.models import Customer
from apps.financial.models import (
    Contract,
    ContractNumberSequence,
    ShopBankAccount,
    ShopFinancialTransaction,
)
from apps.installments.models import Installment
from apps.sales.models import InstallmentSale
from .contract_pdf import (
    generate_contract_pdf,
    contract_pdf_filename,
)


class FinancialCustomerService:

    @staticmethod
    def get_customer_queryset():
        return Customer.objects.select_related(
            "shop",
            "credit_profile",
        ).prefetch_related(
            "installment_sales",
            "documents",
        )

    @staticmethod
    def get_customer(customer_id):
        return (
            FinancialCustomerService.get_customer_queryset()
            .filter(id=customer_id)
            .first()
        )

    @staticmethod
    def get_sales(customer):
        return (
            InstallmentSale.objects.filter(customer=customer)
            .select_related(
                "shop",
                "customer",
                "created_by",
                "plan",
            )
            .prefetch_related(
                "items",
                "installments",
                "checks",
                "guarantee_checks",
            )
            .order_by("-created_at")
        )

    @staticmethod
    def get_financial_summary(customer):
        sales = InstallmentSale.objects.filter(
            customer=customer,
        )

        total_sales = sales.count()

        total_purchase_amount = sales.aggregate(
            total=Sum("total_amount"),
        )[
            "total"
        ] or Decimal("0")

        installments = []

        for sale in sales.prefetch_related("installments"):
            installments.extend(list(sale.installments.all()))  # type: ignore

        total_installments = len(installments)

        paid_installments = sum(
            1 for installment in installments if installment.is_paid
        )

        remaining_installments = total_installments - paid_installments

        total_paid = sum(
            (installment.paid_amount for installment in installments),
            Decimal("0"),
        )

        total_debt = max(
            total_purchase_amount - total_paid,
            Decimal("0"),
        )

        pending_checks = 0
        approved_checks = 0
        rejected_checks = 0

        for sale in sales.prefetch_related(
            "checks",
            "guarantee_checks",
        ):
            checks = list(sale.checks.all())  # type: ignore
            guarantee_checks = list(sale.guarantee_checks.all())  # type: ignore

            all_checks = checks + guarantee_checks

            pending_checks += sum(
                1 for check in all_checks if check.status == "PENDING"
            )

            approved_checks += sum(
                1 for check in all_checks if check.status == "APPROVED"
            )

            rejected_checks += sum(
                1 for check in all_checks if check.status == "REJECTED"
            )

        return {
            "total_sales": total_sales,
            "total_purchase_amount": total_purchase_amount,
            "total_paid": total_paid,
            "total_debt": total_debt,
            "total_installments": total_installments,
            "paid_installments": paid_installments,
            "remaining_installments": remaining_installments,
            "pending_checks": pending_checks,
            "approved_checks": approved_checks,
            "rejected_checks": rejected_checks,
        }

    @staticmethod
    def get_contract(customer):
        sale = (
            InstallmentSale.objects.filter(customer=customer)
            .order_by("-created_at")
            .first()
        )

        if not sale:
            return None

        return Contract.objects.filter(sale=sale).first()

    @staticmethod
    def build_customer_financial_data(customer):

        sales = FinancialCustomerService.get_sales(customer)

        credit = getattr(
            customer,
            "credit_profile",
            None,
        )

        if credit:
            credit_data = {
                "credit_score": credit.credit_score,
                "credit_limit": credit.credit_limit,
                "used_credit": credit.used_credit,
                "available_credit": credit.available_credit(),
                "status": credit.status,
                "checked_at": credit.checked_at,
            }

        else:
            credit_data = {
                "credit_score": 0,
                "credit_limit": Decimal("0"),
                "used_credit": Decimal("0"),
                "available_credit": Decimal("0"),
                "status": "PENDING",
                "checked_at": None,
            }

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

        return {
            "customer": customer,
            "credit": credit_data,
            "sales": sales,
            "invoices": invoices,
            "financial_summary": (
                FinancialCustomerService.get_financial_summary(customer)
            ),
            "contract": (FinancialCustomerService.get_contract(customer)),
        }

    # ==========================================================
    # SHOP PAYMENT
    # ==========================================================

    @staticmethod
    @transaction.atomic
    def pay_shop_invoice(
        *,
        invoice_id,
        bank_account_id,
        amount,
        tracking_number,
        description,
        user,
    ):
        """
        ثبت پرداخت دفتر مرکزی به فروشگاه بابت یک فاکتور.

        تمام عملیات به صورت اتمیک انجام می‌شود.
        """

        # ======================================================
        # INVOICE
        # ======================================================

        invoice = (
            Invoice.objects.select_for_update()
            .select_related(
                "shop",
                "customer",
                "sale",
            )
            .filter(
                id=invoice_id,
            )
            .first()
        )

        if not invoice:
            raise ValueError("فاکتور مورد نظر یافت نشد.")

        if not invoice.shop:
            raise ValueError("این فاکتور فروشگاه مشخصی ندارد.")

        # ======================================================
        # AMOUNT
        # ======================================================

        try:
            payment_amount = Decimal(str(amount))
        except (TypeError, ValueError):
            raise ValueError("مبلغ پرداختی نامعتبر است.")

        if payment_amount <= Decimal("0"):
            raise ValueError("مبلغ پرداختی باید بیشتر از صفر باشد.")

        # ======================================================
        # BANK ACCOUNT
        # ======================================================

        bank_account = (
            ShopBankAccount.objects.select_for_update()
            .filter(
                id=bank_account_id,
                shop=invoice.shop,
                is_active=True,
            )
            .first()
        )

        if not bank_account:
            raise ValueError("حساب بانکی معتبر و فعال برای این فروشگاه یافت نشد.")

        # ======================================================
        # DUPLICATE / PREVIOUS PAYMENTS
        # ======================================================

        existing_transactions = (
            ShopFinancialTransaction.objects.select_for_update()
            .filter(
                invoice=invoice,
                transaction_type=(ShopFinancialTransaction.TransactionType.PAYMENT),
            )
            .exclude(
                status=ShopFinancialTransaction.Status.CANCELLED,
            )
        )

        paid_amount = existing_transactions.filter(
            status=ShopFinancialTransaction.Status.PAID,
        ).aggregate(total=Sum("amount"),)["total"] or Decimal("0")

        remaining_amount = invoice.total_amount - paid_amount

        if remaining_amount <= Decimal("0"):
            raise ValueError("این فاکتور قبلاً به طور کامل تسویه شده است.")

        if payment_amount > remaining_amount:
            raise ValueError("مبلغ پرداختی بیشتر از مبلغ باقی‌مانده فاکتور است.")

        # ======================================================
        # TRACKING NUMBER
        # ======================================================

        tracking_number = str(tracking_number or "").strip()

        if not tracking_number:
            raise ValueError("شماره پیگیری پرداخت الزامی است.")

        # ======================================================
        # DESCRIPTION
        # ======================================================

        description = str(description or "").strip()

        # ======================================================
        # TRANSACTION
        # ======================================================

        financial_transaction = ShopFinancialTransaction.objects.create(
            shop=invoice.shop,
            bank_account=bank_account,
            invoice=invoice,
            sale=invoice.sale,
            transaction_type=(ShopFinancialTransaction.TransactionType.PAYMENT),
            status=(ShopFinancialTransaction.Status.PAID),
            amount=payment_amount,
            transaction_date=timezone.now(),
            tracking_number=tracking_number,
            description=description,
            created_by=user,
        )

        return financial_transaction

    # ==========================================================
    # CONTRACT
    # ==========================================================

    @staticmethod
    def build_contract_snapshot(sale):
        """
        ایجاد Snapshot کامل قرارداد.

        تمام اطلاعات موردنیاز قرارداد در لحظه صدور
        به صورت مستقل از رکوردهای جاری دیتابیس ذخیره می‌شوند.
        """

        customer = sale.customer
        shop = sale.shop

        credit = getattr(
            customer,
            "credit_profile",
            None,
        )

        # ======================================================
        # SELLER / SHOP OWNER
        # ======================================================

        owner = getattr(
            shop,
            "owner",
            None,
        )

        seller_data = {
            "shop_id": shop.id,
            "shop_name": shop.name,
            "shop_phone": shop.phone,
            "shop_address": shop.address,
            "business_license_number": shop.business_license_number,
            "owner": {
                "id": owner.id if owner else None,
                "full_name": (owner.get_full_name() if owner else None),
                "national_code": (owner.national_code if owner else None),
                "phone_number": (owner.phone_number if owner else None),
            },
        }

        # ======================================================
        # CUSTOMER
        # ======================================================

        customer_data = {
            "id": customer.id,
            "full_name": customer.full_name,
            "national_id": customer.national_id,
            "father_name": customer.father_name,
            "mobile_number": customer.mobile_number,
            "postal_code": customer.postal_code,
            "address": customer.address,
            "occupation": customer.occupation,
            "workplace_name": customer.workplace_name,
            "workplace_phone": customer.workplace_phone,
            "workplace_address": customer.workplace_address,
            "status": customer.status,
        }

        # ======================================================
        # GUARANTOR
        # ======================================================

        guarantor = getattr(
            sale,
            "guarantor",
            None,
        )

        guarantor_data = (
            {
                "id": guarantor.id,
                "full_name": guarantor.full_name,
                "father_name": guarantor.father_name,
                "national_id": guarantor.national_id,
                "mobile_number": guarantor.mobile_number,
                "address": guarantor.address,
            }
            if guarantor
            else None
        )

        # ======================================================
        # INSTALLMENTS
        # ======================================================

        installments = Installment.objects.filter(sale=sale).order_by("month_number")

        installment_data = []

        for installment in installments:
            remaining_amount = max(
                installment.amount - installment.paid_amount,
                Decimal("0"),
            )

            installment_data.append(
                {
                    "id": installment.id,  # type: ignore
                    "month_number": installment.month_number,
                    "due_date": (installment.due_date.isoformat()),
                    "amount": str(installment.amount),
                    "paid_amount": str(installment.paid_amount),
                    "remaining_amount": str(remaining_amount),
                    "is_paid": installment.is_paid,
                    "paid_at": (
                        installment.paid_at.isoformat() if installment.paid_at else None
                    ),
                }
            )

        # ======================================================
        # SALE ITEMS
        # ======================================================

        items = []

        for item in sale.items.all():
            items.append(
                {
                    "id": item.id,
                    "product_id": (item.product_id if item.product_id else None),
                    "device_name": item.device_name,
                    "device_type": item.device_type,
                    "device_count": item.device_count,
                    "device_unit_price": str(item.device_unit_price),
                    "total_price": str(item.total_price),
                }
            )

        # ======================================================
        # INSTALLMENT CHECKS
        # ======================================================

        checks = []

        for check in sale.checks.all():
            checks.append(
                {
                    "id": check.id,
                    "type": check.check_type,
                    "check_number": check.check_number,
                    "bank_name": check.bank_name,
                    "installment_id": (check.installment_id),
                    "installment_number": (check.installment_number),
                    "status": check.status,
                    "rejection_reason": (check.rejection_reason),
                }
            )

        # ======================================================
        # GUARANTEE CHECKS
        # ======================================================

        guarantee_checks = []

        for check in sale.guarantee_checks.all():
            guarantee_checks.append(
                {
                    "id": check.id,
                    "check_number": check.check_number,
                    "bank_name": check.bank_name,
                    "check_date": (
                        check.check_date.isoformat() if check.check_date else None
                    ),
                    "amount": (str(check.amount) if check.amount is not None else None),
                    "status": check.status,
                    "rejection_reason": (check.rejection_reason),
                }
            )

        # ======================================================
        # INVOICES
        # ======================================================

        invoices = (
            Invoice.objects.filter(customer=customer)
            .prefetch_related("items")
            .order_by("-created_at")
        )

        invoice_data = []

        for invoice in invoices:
            invoice_items = []

            for item in invoice.items.all():  # type: ignore
                invoice_items.append(
                    {
                        "id": item.id,
                        "product_id": item.product_id,
                        "quantity": item.quantity,
                        "unit_price": str(item.unit_price),
                        "total_price": str(item.total_price()),
                    }
                )

            invoice_data.append(
                {
                    "id": invoice.id,  # type: ignore
                    "invoice_number": (invoice.invoice_number),
                    "total_amount": str(invoice.total_amount),
                    "status": invoice.status,
                    "issued_at": (
                        invoice.issued_at.isoformat() if invoice.issued_at else None
                    ),
                    "paid_at": (
                        invoice.paid_at.isoformat() if invoice.paid_at else None
                    ),
                    "items": invoice_items,
                }
            )

        # ======================================================
        # FINANCIAL SUMMARY
        # ======================================================

        financial_summary = FinancialCustomerService.get_financial_summary(customer)

        # Decimal → string
        financial_summary = {
            key: (str(value) if isinstance(value, Decimal) else value)
            for key, value in financial_summary.items()
        }

        # ======================================================
        # CREDIT
        # ======================================================

        credit_data = (
            {
                "credit_score": credit.credit_score,
                "credit_limit": str(credit.credit_limit),
                "used_credit": str(credit.used_credit),
                "available_credit": str(credit.available_credit()),
                "status": credit.status,
                "checked_at": (
                    credit.checked_at.isoformat() if credit.checked_at else None
                ),
            }
            if credit
            else None
        )

        # ======================================================
        # SALE
        # ======================================================

        sale_data = {
            "id": sale.id,
            "total_amount": str(sale.total_amount),
            "down_payment": str(sale.down_payment),
            "principal_amount": str(sale.principal_amount),
            "interest_rate": str(sale.interest_rate),
            "total_interest": str(sale.total_interest),
            "total_payout": str(sale.total_payout),
            "months": sale.months,
            "monthly_payment": str(sale.monthly_payment),
            "paid_installments": (sale.paid_installments),
            "status": sale.status,
            "identity_verified": (sale.identity_verified),
            "credit_score": sale.credit_score,
            "created_at": (sale.created_at.isoformat()),
        }

        # ======================================================
        # PENALTY
        # ======================================================

        penalty_rate = Decimal("0.005")

        daily_delay_penalty = sale.total_amount * penalty_rate

        penalty_data = {
            "daily_rate": str(penalty_rate),
            "daily_amount": str(daily_delay_penalty),
            "description": ("جریمه تأخیر روزانه معادل " "پنج دهم درصد بهای کل معامله"),
        }

        # ======================================================
        # FINAL SNAPSHOT
        # ======================================================

        return {
            "contract_version": 2,
            "seller": seller_data,
            "customer": customer_data,
            "guarantor": guarantor_data,
            "sale": sale_data,
            "credit": credit_data,
            "items": items,
            "installments": installment_data,
            "checks": checks,
            "guarantee_checks": guarantee_checks,
            "invoices": invoice_data,
            "financial_summary": financial_summary,
            "penalty": penalty_data,
        }

    @staticmethod
    @transaction.atomic
    def approve_contract(
        *,
        customer_id,
        user,
    ):
        """
        تأیید نهایی مالی قرارداد.

        در این مرحله قرارداد صادر نمی‌شود
        و شماره قرارداد نیز مصرف نمی‌شود.
        """

        customer = Customer.objects.select_related(
            "shop",
            "credit_profile",
        ).get(
            id=customer_id,
        )

        sale = (
            InstallmentSale.objects.select_related(
                "customer",
                "shop",
                "shop__owner",
                "created_by",
                "plan",
                "guarantor",
            )
            .prefetch_related(
                "items",
                "installments",
                "checks",
                "guarantee_checks",
            )
            .filter(
                customer=customer,
            )
            .order_by("-created_at")
            .first()
        )

        if not sale:
            raise ValueError("برای این مشتری فروش اقساطی وجود ندارد.")

        if sale.status in {
            InstallmentSale.Status.CANCELLED,
            InstallmentSale.Status.DRAFT,
        }:
            raise ValueError("وضعیت فروش اجازه تأیید مالی قرارداد را نمی‌دهد.")

        if not sale.identity_verified:
            raise ValueError("هویت مشتری هنوز تأیید نشده است.")

        if not sale.checks_complete:
            raise ValueError("تمام چک‌های مورد نیاز فروش هنوز تأیید نشده‌اند.")

        contract = Contract.objects.filter(
            sale=sale,
        ).first()

        if not contract:
            raise ValueError(
                "برای این فروش هنوز قراردادی ایجاد نشده است. "
                "ابتدا مشتری باید توسط دفتر مرکزی تأیید شود."
            )

        if contract.status == Contract.Status.ISSUED:
            raise ValueError("این قرارداد قبلاً صادر شده است.")

        if contract.status == Contract.Status.CANCELLED:
            raise ValueError("قرارداد لغو شده و امکان تأیید مجدد آن وجود ندارد.")

        if contract.status == Contract.Status.APPROVED:
            raise ValueError("این قرارداد قبلاً تأیید مالی شده است.")

        if contract.status != Contract.Status.DRAFT:
            raise ValueError("وضعیت قرارداد برای تأیید مالی معتبر نیست.")

        contract.status = Contract.Status.APPROVED
        contract.approved_by = user
        contract.approved_at = timezone.now()

        contract.save(
            update_fields=[
                "status",
                "approved_by",
                "approved_at",
                "updated_at",
            ]
        )

        return contract

    @staticmethod
    @transaction.atomic
    def issue_contract(
        *,
        customer_id,
        user,
    ):
        """
        صدور نهایی قرارداد.

        قرارداد باید قبلاً توسط واحد مالی تأیید شده باشد.
        شماره قرارداد در همین مرحله مصرف می‌شود.
        PDF قرارداد نیز در همین مرحله تولید و روی سرور ذخیره می‌شود.
        """

        customer = Customer.objects.get(
            id=customer_id,
        )

        sale = (
            InstallmentSale.objects.filter(
                customer=customer,
            )
            .order_by("-created_at")
            .first()
        )

        if not sale:
            raise ValueError("برای این مشتری فروش اقساطی وجود ندارد.")

        contract = (
            Contract.objects.select_for_update()
            .filter(
                sale=sale,
            )
            .first()
        )

        if not contract:
            raise ValueError("قراردادی برای این فروش ایجاد نشده است.")

        if contract.status == Contract.Status.ISSUED:
            raise ValueError("این قرارداد قبلاً صادر شده است.")

        if contract.status != Contract.Status.APPROVED:
            raise ValueError("قرارداد ابتدا باید توسط واحد مالی تأیید نهایی شود.")

        if not contract.approved_by:
            raise ValueError("تأییدکننده مالی قرارداد مشخص نشده است.")

        # sequence = ContractNumberSequence.objects.select_for_update().get(
        #     name="SALE_CONTRACT",
        # )

        # contract_number = sequence.next_number

        # sequence.next_number += 1

        # sequence.save(
        #     update_fields=[
        #         "next_number",
        #         "updated_at",
        #     ]
        # )

        contract_number = contract.contract_number

        if not contract_number:
            raise ValueError("شماره قرارداد برای این قرارداد ثبت نشده است.")

        issued_at = timezone.now()

        contract.status = Contract.Status.ISSUED
        contract.issued_by = user
        contract.issued_at = issued_at

        contract.contract_data = {
            **contract.contract_data,
            # "contract_number": contract_number,
            "issued_at": issued_at.isoformat(),
        }

        # ======================================================
        # Generate PDF
        # ======================================================

        pdf_buffer = generate_contract_pdf(
            contract,
        )

        pdf_filename = contract_pdf_filename(
            contract,
        )

        contract.pdf_file.save(
            pdf_filename,
            ContentFile(
                pdf_buffer.getvalue(),
            ),
            save=False,
        )

        # ======================================================
        # Final database save
        # ======================================================

        contract.save(
            update_fields=[
                # "contract_number",
                "status",
                "issued_by",
                "issued_at",
                "contract_data",
                "pdf_file",
                "updated_at",
            ]
        )

        return contract

    @staticmethod
    @transaction.atomic
    def cancel_contract(
        *,
        contract_id,
        user,
        reason,
    ):
        """
        لغو قرارداد توسط دفتر مرکزی.

        فقط قرارداد صادرشده امکان لغو دارد.
        دلیل لغو و کاربر لغوکننده ثبت می‌شوند.
        """

        reason = (reason or "").strip()

        if not reason:
            raise ValueError("دلیل لغو قرارداد الزامی است.")

        contract = (
            Contract.objects.select_for_update()
            .select_related(
                "sale",
                "sale__customer",
            )
            .filter(
                id=contract_id,
            )
            .first()
        )

        if not contract:
            raise ValueError("قرارداد مورد نظر یافت نشد.")

        if contract.status == Contract.Status.CANCELLED:
            raise ValueError("این قرارداد قبلاً لغو شده است.")

        if contract.status != Contract.Status.ISSUED:
            raise ValueError("فقط قرارداد صادرشده امکان لغو دارد.")

        contract.status = Contract.Status.CANCELLED
        contract.cancelled_by = user
        contract.cancelled_at = timezone.now()
        contract.cancellation_reason = reason

        contract.save(
            update_fields=[
                "status",
                "cancelled_by",
                "cancelled_at",
                "cancellation_reason",
                "updated_at",
            ]
        )

        return contract

    @staticmethod
    @transaction.atomic
    def reactivate_contract(
        *,
        contract_id,
        user,
    ):
        """
        فعال‌سازی مجدد قرارداد لغوشده.

        قرارداد:
        CANCELLED -> DRAFT

        سپس باید دوباره مراحل تأیید مالی و صدور را طی کند.
        """

        contract = (
            Contract.objects.select_for_update()
            .select_related(
                "sale",
                "sale__customer",
            )
            .filter(
                id=contract_id,
            )
            .first()
        )

        if not contract:
            raise ValueError("قرارداد مورد نظر یافت نشد.")

        if contract.status != Contract.Status.CANCELLED:
            raise ValueError("فقط قرارداد لغوشده امکان فعال‌سازی مجدد دارد.")

        contract.status = Contract.Status.DRAFT
        contract.is_active = True

        # اطلاعات تأیید قبلی دیگر معتبر نیستند.
        contract.approved_by = None
        contract.approved_at = None

        # اطلاعات لغو را پاک نمی‌کنیم.
        # سابقه لغو در دیتابیس باقی می‌ماند.

        contract.save(
            update_fields=[
                "status",
                "is_active",
                "approved_by",
                "approved_at",
                "updated_at",
            ]
        )

        return contract

    @staticmethod
    @transaction.atomic
    def set_contract_activation(
        *,
        contract_id,
        is_active,
        user,
    ):
        """
        فعال یا غیرفعال کردن قرارداد.

        این وضعیت مستقل از status قرارداد است.
        """

        contract = (
            Contract.objects.select_for_update()
            .filter(
                id=contract_id,
            )
            .first()
        )

        if not contract:
            raise ValueError("قرارداد مورد نظر یافت نشد.")

        if contract.status == Contract.Status.CANCELLED:
            raise ValueError(
                "قرارداد لغوشده را نمی‌توان فعال یا غیرفعال کرد. "
                "ابتدا قرارداد را فعال‌سازی مجدد کنید."
            )

        contract.is_active = bool(is_active)

        contract.save(
            update_fields=[
                "is_active",
                "updated_at",
            ]
        )

        return contract


class FinancialShopSettlementService:

    @staticmethod
    def get_shop_invoices(
        *,
        shop_id=None,
        status=None,
    ):
        """
        فاکتورهایی که مربوط به فروشگاه هستند
        و وضعیت تسویه آنها قابل مشاهده است.
        """

        queryset = (
            Invoice.objects.select_related(
                "shop",
                "customer",
                "sale",
            )
            .prefetch_related(
                "items",
                "shop_financial_transactions",
            )
            .order_by("-created_at")
        )

        if shop_id:
            queryset = queryset.filter(
                shop_id=shop_id,
            )

        if status:
            queryset = queryset.filter(
                status=status,
            )

        return queryset

    @staticmethod
    def get_invoice_settlement_status(invoice):
        """
        وضعیت تسویه یک فاکتور با فروشگاه.
        """

        transactions = ShopFinancialTransaction.objects.filter(
            invoice=invoice,
            transaction_type=ShopFinancialTransaction.TransactionType.PAYMENT,
        ).order_by("-created_at")

        paid_amount = sum(
            (
                transaction.amount
                for transaction in transactions
                if transaction.status == ShopFinancialTransaction.Status.PAID
            ),
            Decimal("0"),
        )

        invoice_amount = invoice.total_amount

        remaining_amount = max(
            invoice_amount - paid_amount,
            Decimal("0"),
        )

        if paid_amount >= invoice_amount:
            settlement_status = "PAID"

        elif paid_amount > 0:
            settlement_status = "PARTIALLY_PAID"

        else:
            settlement_status = "UNPAID"

        return {
            "invoice_amount": invoice_amount,
            "paid_amount": paid_amount,
            "remaining_amount": remaining_amount,
            "status": settlement_status,
            "transactions": transactions,
        }

    @staticmethod
    @transaction.atomic
    def settle_invoice(
        *,
        invoice_id,
        bank_account_id,
        user,
        tracking_number="",
        description="",
    ):
        """
        تسویه فاکتور با فروشگاه.

        مبلغ پرداختی هرگز از Frontend دریافت نمی‌شود.
        مبلغ مستقیماً از invoice.total_amount محاسبه می‌شود.
        """

        invoice = (
            Invoice.objects.select_for_update()
            .select_related(
                "shop",
                "customer",
            )
            .get(
                id=invoice_id,
            )
        )

        # ======================================================
        # بررسی فاکتور
        # ======================================================

        if invoice.status == "CANCELLED":
            raise ValueError("فاکتور لغوشده قابل تسویه نیست.")

        if invoice.status == "REFUNDED":
            raise ValueError("فاکتور برگشت‌خورده قابل تسویه نیست.")

        # ======================================================
        # بررسی حساب بانکی
        # ======================================================

        bank_account = (
            ShopBankAccount.objects.select_for_update()
            .filter(
                id=bank_account_id,
                shop=invoice.shop,
                is_active=True,
            )
            .first()
        )

        if not bank_account:
            raise ValueError("حساب بانکی معتبر و فعال برای این فروشگاه پیدا نشد.")

        # ======================================================
        # بررسی تسویه قبلی
        # ======================================================

        existing_paid = ShopFinancialTransaction.objects.filter(
            invoice=invoice,
            transaction_type=(ShopFinancialTransaction.TransactionType.PAYMENT),
            status=ShopFinancialTransaction.Status.PAID,
        ).aggregate(total=Sum("amount"),).get("total") or Decimal("0")

        remaining_amount = max(
            invoice.total_amount - existing_paid,
            Decimal("0"),
        )

        if remaining_amount <= 0:
            raise ValueError("این فاکتور قبلاً به طور کامل تسویه شده است.")

        # ======================================================
        # مبلغ پرداختی
        # ======================================================

        amount = remaining_amount

        # ======================================================
        # ایجاد تراکنش
        # ======================================================

        financial_transaction = ShopFinancialTransaction.objects.create(
            shop=invoice.shop,
            invoice=invoice,
            bank_account=bank_account,
            transaction_type=(ShopFinancialTransaction.TransactionType.PAYMENT),
            status=ShopFinancialTransaction.Status.PAID,
            amount=amount,
            transaction_date=timezone.now(),
            tracking_number=(tracking_number or "").strip(),
            description=(description or "").strip(),
            created_by=user,
        )

        return financial_transaction
