from decimal import Decimal

# from django.db import transaction
from django.utils import timezone

# from .models import Contract, ContractNumberSequence


class ContractService:

    @staticmethod
    def build_contract_data(sale):
        customer = sale.customer
        shop = sale.shop
        owner = shop.owner

        installments = list(sale.installments.all().order_by("month_number"))

        items = list(sale.items.all())

        return {
            "customer": {
                "id": customer.id,
                "full_name": customer.full_name,
                "national_id": customer.national_id,
                "father_name": customer.father_name,
                "mobile_number": customer.mobile_number,
                "address": customer.address,
                "postal_code": customer.postal_code,
                "occupation": customer.occupation,
                "workplace_name": customer.workplace_name,
                "workplace_phone": customer.workplace_phone,
                "workplace_address": customer.workplace_address,
            },
            "seller": {
                "name": (f"{owner.first_name} {owner.last_name}").strip(),
                "national_code": owner.national_code,
                "phone_number": owner.phone_number,
                "address": shop.address,
            },
            "shop": {
                "id": shop.id,
                "name": shop.name,
                "phone": shop.phone,
                "address": shop.address,
                "business_license_number": (shop.business_license_number),
            },
            "sale": {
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
            },
            "products": [
                {
                    "name": item.device_name,
                    "type": item.device_type,
                    "count": item.device_count,
                    "unit_price": str(item.device_unit_price),
                    "total_price": str(item.total_price),
                }
                for item in items
            ],
            "installments": [
                {
                    "number": installment.month_number,
                    "due_date": (installment.due_date.isoformat()),
                    "amount": str(installment.amount),
                    "paid_amount": str(installment.paid_amount),
                    "remaining_amount": str(
                        max(
                            installment.amount - installment.paid_amount,
                            Decimal("0"),
                        )
                    ),
                    "is_paid": installment.is_paid,
                    "paid_at": (
                        installment.paid_at.isoformat() if installment.paid_at else None
                    ),
                }
                for installment in installments
            ],
            "first_installment_date": (
                installments[0].due_date.isoformat() if installments else None
            ),
            "last_installment_date": (
                installments[-1].due_date.isoformat() if installments else None
            ),
            "generated_at": timezone.now().isoformat(),
        }

    @staticmethod
    def get_contract_preview(sale):
        return ContractService.build_contract_data(sale)

    # @staticmethod
    # @transaction.atomic
    # def issue_contract(
    #     sale,
    #     user,
    #     late_penalty,
    #     guarantor=None,
    # ):
    #     """
    #     صدور نهایی قرارداد.

    #     این متد باید فقط بعد از تأیید نهایی
    #     دفتر مرکزی اجرا شود.
    #     """

    #     existing_contract = (
    #         Contract.objects.select_for_update().filter(sale=sale).first()
    #     )

    #     if existing_contract:
    #         if existing_contract.status == Contract.Status.ISSUED:
    #             return existing_contract

    #         raise ValueError("برای این فروش قرارداد قبلاً ایجاد شده است.")

    #     sequence = ContractNumberSequence.objects.select_for_update().get(
    #         name="SALE_CONTRACT"
    #     )

    #     contract_number = sequence.next_number

    #     sequence.next_number += 1

    #     sequence.save(
    #         update_fields=[
    #             "next_number",
    #             "updated_at",
    #         ]
    #     )

    #     contract_data = ContractService.build_contract_data(sale)

    #     contract_data["late_penalty"] = str(late_penalty)

    #     contract_data["guarantor"] = guarantor if guarantor else None

    #     now = timezone.now()

    #     contract = Contract.objects.create(
    #         sale=sale,
    #         contract_number=contract_number,
    #         status=Contract.Status.ISSUED,
    #         contract_data=contract_data,
    #         issued_by=user,
    #         issued_at=now,
    #     )

    #     return contract
