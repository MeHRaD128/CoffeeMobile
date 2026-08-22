from django.db.models import Sum, Count

from apps.sales.models import SaleRequest
from apps.customers.models import Customer



def central_dashboard():


    total_sales = SaleRequest.objects.count()


    total_customers = Customer.objects.count()


    sales_amount = (
        SaleRequest.objects
        .aggregate(
            total=Sum("total_amount")
        )
        ["total"]
        or 0
    )


    return {


        "total_sales": total_sales,


        "total_customers": total_customers,


        "sales_amount": sales_amount,


    }
