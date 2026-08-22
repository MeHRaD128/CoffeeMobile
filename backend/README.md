# CoffeeMobile Project - Installment Sales Management System

This project is an enterprise-grade ERP/CRM platform designed with a **B2B2C** architecture. It facilitates and automates the process of installment-based electronic sales (mobiles, tablets, etc.) among three core nodes: the **Central Office**, **Contracted Shops**, and **End Consumers**.

---

## 🏗️ Core Architecture (The Triangle Pattern)

The platform is engineered around a strategic triangle where each node operates with dedicated business logic and isolated access layers:

* **Node 1 (Platform/Admin):** Central Office; Supervises the ecosystem, manages risk mitigation, and evaluates credit line approvals.
* **Node 2 (Merchant/Vendor):** Shop Owners; Registers customer profiles, uploads financial/KYC documents, and submits invoice requests directly from physical stores.
* **Node 3 (Consumer):** End-User Records; The buyers undergoing the credit validation and automated installment generation workflow.

---

## 📁 Project Directory Structure (Modular Monolith)

The codebase is structured modularly to guarantee a seamless transition to a Microservices architecture in the future:

```text
📦 CoffeeMobile_project
┃
┣🐳 docker-compose.yml       # Docker configuration for PostgreSQL & Redis
┣📜 manage.py                # Django management script
┣📜 requirements.txt         # Core dependencies (DRF, SimpleJWT, etc.)
┃
┣📂 CoffeeMobile_project           # Main project configuration directory
┃  ┣📜 settings.py           # Database, Cache, and CORS configurations
┃  ┗📜 urls.py               # Root URL router combining core APIs
┃
┣📂 users                    # [Node 1]: Core Identity, Roles & Authentication
┃  ┣📜 models.py             └──> Tables: [User (Custom Extended)]
┃  ┣📜 views.py              └──> Logic: Passwordless OTP, JWT (Access/Refresh)
┃  ┗📜 urls.py               └──> Endpoints: `/api/v1/users/auth/`
┃
┣📂 shops                    # [Node 2]: Merchant & Shop Management
┃  ┣📜 models.py             └──> Tables: [ShopProfile] (Business license, verification status)
┃  ┣📜 views.py              └──> Logic: Shop onboardings & central activations
┃  ┗📜 urls.py               └──> Endpoints: `/api/v1/shops/`
┃
┣📂 customers                # [Node 3]: Customer Profiles & KYC Validation
┃  ┣📜 models.py             └──> Tables: [CustomerProfile, CustomerDocument]
┃  ┣📜 views.py              └──> Logic: Identity matching, bank statements & document uploads
┃  ┗📜 urls.py               └──> Endpoints: `/api/v1/customers/`
┃
┣📂 invoices                 # [Process Interface]: Invoice Workflow (Shops 🔁 Central Office)
┃  ┣📜 models.py             └──> Tables: [InvoiceRequest, InvoiceItem]
┃  ┣📜 views.py              └──> Logic: Approval state machine (DRAFT, PENDING, APPROVED, REJECTED)
┃  ┗📜 urls.py               └──> Endpoints: `/api/v1/invoices/`
┃
┗📂 payments                 # [Financial Interface]: Credit, Installments & Assurances (Central Office 🔁 Customers)
   ┣📜 models.py             └──> Tables: [LoanContract, Installment, Cheque]
   ┣📜 views.py              └──> Logic: Interest computation, cheque clearing, gateway integration
   ┗📜 urls.py               └──> Endpoints: `/api/v1/payments/`




| اپ            | فقط مسئول                               |
| ------------- | --------------------------------------- |
| accounts      | احراز هویت و نقش‌ها                     |
| organizations | فروشگاه‌ها، نمایندگی‌ها و اطلاعات حقوقی |
| customers     | اطلاعات مشتری و مدارک                   |
| catalog       | کالاها و دسته‌بندی‌ها                   |
| inventory     | موجودی و انبار                          |
| sales         | درخواست فروش و جریان فروش               |
| approvals     | تمام فرآیندهای تأیید                    |
| billing       | صدور و مدیریت فاکتور                    |
| installments  | برنامه اقساط                            |
| payments      | دریافت و ثبت پرداخت                     |
| settlements   | تسویه با فروشگاه‌ها                     |
| notifications | ارسال اعلان‌ها                          |
| reports       | گزارش‌گیری                              |
| audit         | ثبت تاریخچه و تغییرات                   |
| settings      | تنظیمات سیستم                           |
