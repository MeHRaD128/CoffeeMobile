from decimal import Decimal

from django.utils import timezone

from apps.customers.models import Customer
from apps.sales.models import InstallmentSale

today = timezone.localdate()


class FinancialProfileService:

    @staticmethod
    def build(customer: Customer) -> dict:

        sale = (
            InstallmentSale.objects.filter(
                customer=customer,
            )
            .select_related(
                "plan",
            )
            .prefetch_related(
                "installments",
            )
            .order_by("-created_at")
            .first()
        )

        credit_profile = getattr(
            customer,
            "credit_profile",
            None,
        )

        customer_data = {
            "id": customer.id,  # type: ignore
            "full_name": customer.full_name,
            "national_id": customer.national_id,
            "mobile_number": customer.mobile_number,
            "status": customer.status,
            "created_at": customer.created_at,
        }

        credit_data = {
            "credit_score": 0,
            "status": "PENDING",
            "credit_limit": Decimal("0"),
            "used_credit": Decimal("0"),
            "available_credit": Decimal("0"),
        }

        if credit_profile:

            credit_data = {
                "credit_score": credit_profile.credit_score,
                "status": credit_profile.status,
                "credit_limit": credit_profile.credit_limit,
                "used_credit": credit_profile.used_credit,
                "available_credit": credit_profile.available_credit(),
            }

        if sale is None:

            return {
                "customer": customer_data,
                "credit": credit_data,
                "sale": None,
                "installments": [],
                "statistics": {
                    "total_installments": 0,
                    "paid_count": 0,
                    "unpaid_count": 0,
                    "overdue_count": 0,
                    "total_paid": Decimal("0"),
                    "total_unpaid": Decimal("0"),
                    "next_installment_date": None,
                },
            }

        installments_queryset = sale.installments.all()  # type: ignore

        installments = []

        total_paid = Decimal("0")
        total_unpaid = Decimal("0")

        paid_count = 0
        unpaid_count = 0
        overdue_count = 0

        next_due_date = None

        for installment in installments_queryset:

            installments.append(
                {
                    "month_number": installment.month_number,
                    "due_date": installment.due_date,
                    "amount": installment.amount,
                    "paid_amount": installment.paid_amount,
                    "is_paid": installment.is_paid,
                    "paid_at": installment.paid_at,
                }
            )

            if installment.is_paid:

                paid_count += 1
                total_paid += installment.paid_amount

            else:

                unpaid_count += 1

                remain = installment.amount - installment.paid_amount

                total_unpaid += remain

                if installment.due_date < today:
                    overdue_count += 1

                if next_due_date is None:
                    next_due_date = installment.due_date

        sale_data = {
            "id": sale.id,  # type: ignore
            "status": sale.status,
            "plan": {
                "id": sale.plan.id,
                "code": sale.plan.code,
                "name": sale.plan.name,
                "fee_percent": sale.plan.fee_percent,
                "description": sale.plan.description,
                "is_active": sale.plan.is_active,
            },
            "months": sale.months,
            "total_amount": sale.total_amount,
            "down_payment": sale.down_payment,
            "principal_amount": sale.principal_amount,
            "total_interest": sale.total_interest,
            "total_payout": sale.total_payout,
            "monthly_payment": sale.monthly_payment,
            "paid_installments": sale.paid_installments,
            "remaining_installments": max(
                sale.months - sale.paid_installments,
                0,
            ),
            "created_at": sale.created_at,
        }

        statistics = {
            "total_installments": len(installments),
            "paid_count": paid_count,
            "unpaid_count": unpaid_count,
            "overdue_count": overdue_count,
            "total_paid": total_paid,
            "total_unpaid": total_unpaid,
            "next_installment_date": next_due_date,
        }

        return {
            "customer": customer_data,
            "credit": credit_data,
            "sale": sale_data,
            "installments": installments,
            "statistics": statistics,
        }
