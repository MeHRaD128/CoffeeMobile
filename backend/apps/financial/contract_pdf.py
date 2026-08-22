from io import BytesIO
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.utils import timezone

from reportlab.lib.enums import TA_RIGHT, TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    PageBreak,
)

from bidi.algorithm import get_display
import arabic_reshaper

from .contract_template import CONTRACT_TEMPLATE

# ==========================================================
# Font
# ==========================================================

FONT_PATH = (
    Path(settings.BASE_DIR) / "apps" / "financial" / "fonts" / "Vazirmatn-Regular.ttf"
)

FONT_NAME = "Vazirmatn"

pdfmetrics.registerFont(
    TTFont(
        FONT_NAME,
        FONT_PATH,
    )
)


# ==========================================================
# RTL helpers
# ==========================================================


def rtl(text):
    """
    آماده‌سازی متن فارسی برای نمایش صحیح در ReportLab.
    """

    if text is None:
        return ""

    text = str(text)

    reshaped = arabic_reshaper.reshape(text)

    return get_display(reshaped)


# ==========================================================
# Data helpers
# ==========================================================


def safe(value, default=""):
    """
    مقدار None را به رشته قابل استفاده در قرارداد تبدیل می‌کند.
    """

    if value is None:
        return default

    value = str(value).strip()

    return value if value else default


def money(value, default="0"):
    """
    تبدیل مبلغ به رشته مناسب برای قرارداد.
    """

    if value is None:
        return default

    try:
        decimal_value = Decimal(str(value))
    except Exception:
        return safe(value, default)

    return f"{decimal_value:,.0f}"


def contract_date(value):
    """
    تبدیل تاریخ ISO به تاریخ قابل نمایش.

    فعلاً همان تاریخ ISO را نگه می‌داریم تا
    منطق تبدیل تقویم شمسی را بعداً مستقل اضافه کنیم.
    """

    if not value:
        return ""

    value = str(value)

    if "T" in value:
        value = value.split("T", 1)[0]

    return value


# ==========================================================
# Product formatting
# ==========================================================


def build_products_text(products):
    """
    تبدیل لیست کالاها به متن قابل استفاده در قرارداد.
    """

    if not products:
        return "................................"

    result = []

    for product in products:
        name = safe(
            product.get("name"),
            "کالا",
        )

        count = product.get(
            "count",
            1,
        )

        result.append(f"{name} (تعداد: {count})")

    return "، ".join(result)


# ==========================================================
# Contract context
# ==========================================================


def build_contract_context(contract):
    """
    داده‌های قرارداد را به متغیرهای مورد نیاز
    CONTRACT_TEMPLATE تبدیل می‌کند.

    نکته:
    داده‌ها از contract.contract_data خوانده می‌شوند
    تا PDF بر اساس Snapshot قرارداد صادرشده ساخته شود.
    """

    data = contract.contract_data or {}

    customer = data.get("customer") or {}

    seller = data.get("seller") or {}

    shop = data.get("shop") or {}

    sale = data.get("sale") or {}

    products = data.get("products") or []

    installments = data.get("installments") or []

    guarantor = data.get("guarantor") or {}

    issued_at = contract.issued_at or timezone.now()

    # ------------------------------------------------------
    # Installment dates
    # ------------------------------------------------------

    first_installment_date = (
        installments[0].get("due_date")
        if installments
        else data.get("first_installment_date")
    )

    last_installment_date = (
        installments[-1].get("due_date")
        if installments
        else data.get("last_installment_date")
    )

    # ------------------------------------------------------
    # Context
    # ------------------------------------------------------

    return {
        "contract_number": safe(contract.contract_number),
        "company_name": safe(
            shop.get("name"),
            "................................",
        ),
        "contract_date": issued_at.strftime("%Y-%m-%d"),
        "contract_time": issued_at.strftime("%H:%M:%S"),
        # --------------------------------------------------
        # Seller
        # --------------------------------------------------
        "seller_name": safe(
            seller.get("name"),
            "................................",
        ),
        "seller_national_id": safe(
            seller.get("national_code"),
            "................................",
        ),
        "seller_address": safe(
            seller.get("address"),
            "................................",
        ),
        "seller_phone": safe(
            seller.get("phone_number"),
            "................................",
        ),
        # --------------------------------------------------
        # Customer
        # --------------------------------------------------
        "customer_name": safe(
            customer.get("full_name"),
            "................................",
        ),
        "customer_father_name": safe(
            customer.get("father_name"),
            "................................",
        ),
        "customer_national_id": safe(
            customer.get("national_id"),
            "................................",
        ),
        "customer_address": safe(
            customer.get("address"),
            "................................",
        ),
        "customer_mobile": safe(
            customer.get("mobile_number"),
            "................................",
        ),
        # --------------------------------------------------
        # Products
        # --------------------------------------------------
        "products": build_products_text(products),
        # --------------------------------------------------
        # Sale
        # --------------------------------------------------
        "total_amount": money(sale.get("total_amount")),
        "down_payment": money(sale.get("down_payment")),
        "installments_count": sale.get(
            "months",
            len(installments),
        ),
        "monthly_payment": money(sale.get("monthly_payment")),
        "first_installment_date": contract_date(first_installment_date),
        "last_installment_date": contract_date(last_installment_date),
        # --------------------------------------------------
        # Late penalty
        # --------------------------------------------------
        "late_penalty": money(data.get("late_penalty")),
        # --------------------------------------------------
        # Guarantor
        # --------------------------------------------------
        "guarantor_name": safe(
            guarantor.get("name"),
            "................................",
        ),
        "guarantor_father_name": safe(
            guarantor.get("father_name"),
            "................................",
        ),
        "guarantor_national_id": safe(
            guarantor.get("national_id"),
            "................................",
        ),
        "guarantor_mobile": safe(
            guarantor.get("mobile"),
            "................................",
        ),
    }


# ==========================================================
# Render template
# ==========================================================


def render_contract_text(contract):
    """
    پر کردن CONTRACT_TEMPLATE با اطلاعات قرارداد.
    """

    context = build_contract_context(contract)

    return CONTRACT_TEMPLATE.format(**context)


# ==========================================================
# PDF styles
# ==========================================================


def build_styles():
    """
    Styleهای PDF قرارداد.
    """

    return {
        "body": ParagraphStyle(
            name="ContractBody",
            fontName=FONT_NAME,
            fontSize=11,
            leading=20,
            alignment=TA_RIGHT,
            rightIndent=0,
            leftIndent=0,
            spaceAfter=6,
            wordWrap="RTL",
        ),
        "title": ParagraphStyle(
            name="ContractTitle",
            fontName=FONT_NAME,
            fontSize=14,
            leading=24,
            alignment=TA_CENTER,
            spaceAfter=12,
            wordWrap="RTL",
        ),
        "signature": ParagraphStyle(
            name="ContractSignature",
            fontName=FONT_NAME,
            fontSize=11,
            leading=24,
            alignment=TA_RIGHT,
            spaceBefore=8,
            spaceAfter=8,
            wordWrap="RTL",
        ),
    }


# ==========================================================
# PDF generation
# ==========================================================


def generate_contract_pdf(contract):
    """
    تولید PDF قرارداد صادرشده.

    خروجی:
        BytesIO
    """

    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
        title=(f"قرارداد فروش اقساطی " f"#{contract.contract_number}"),
        author="CoffeeMobile",
    )

    styles = build_styles()

    story = []

    contract_text = render_contract_text(contract)

    paragraphs = contract_text.split("\n\n")

    for paragraph in paragraphs:

        paragraph = paragraph.strip()

        if not paragraph:
            continue

        # --------------------------------------------------
        # Signature lines
        # --------------------------------------------------

        if (
            paragraph.startswith("خریدار:")
            or paragraph.startswith("ضامن:")
            or paragraph.startswith("گواه:")
            or paragraph.startswith("فروشنده:")
        ):
            style = styles["signature"]

        # --------------------------------------------------
        # Main title
        # --------------------------------------------------

        elif paragraph.startswith("قرارداد فروش اقساطی") or paragraph == "به نام خدا":
            style = styles["title"]

        # --------------------------------------------------
        # Normal body
        # --------------------------------------------------

        else:
            style = styles["body"]

        story.append(
            Paragraph(
                rtl(paragraph),  # type: ignore
                style,
            )
        )

        story.append(
            Spacer(
                1,
                2 * mm,
            )
        )

    document.build(story)

    buffer.seek(0)

    return buffer


# ==========================================================
# PDF filename
# ==========================================================


def contract_pdf_filename(contract):
    """
    نام فایل PDF قرارداد.
    """

    return f"contract-" f"{contract.contract_number}.pdf"
