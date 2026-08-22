# مستند رسمی API

## CRM / ERP — Backend API Documentation

**نسخه:** V1
**مخاطب:** Frontend Developer
**Backend:** Django / Django REST Framework
**API Style:** REST
**Authentication:** JWT Bearer Token
**Base URL توسعه:** `http://127.0.0.1:8000/api/v1`

---

# 1. مقدمه

این سند مرجع ارتباط Frontend با Backend پروژه CRM/ERP است.

هدف این مستند این است که توسعه‌دهنده Frontend بداند:

* چه APIهایی در Backend وجود دارند.
* هر API چه کاری انجام می‌دهد.
* چه متدی باید استفاده شود.
* آیا احراز هویت لازم است یا خیر.
* چه پارامترهایی باید ارسال شوند.
* ساختار کلی Request چیست.
* ساختار Response چیست.
* چه زمانی از هر API استفاده شود.
* ارتباط APIها با جریان کاری سیستم چگونه است.

---

# 2. Base URL

تمام APIهای نسخه فعلی از Base URL زیر استفاده می‌کنند:

```text
http://127.0.0.1:8000/api/v1
```

بنابراین برای مثال:

```text
GET /shop/customers/
```

به شکل کامل:

```text
GET http://127.0.0.1:8000/api/v1/shop/customers/
```

---

# 3. احراز هویت

APIهای محافظت‌شده با JWT کار می‌کنند.

برای APIهای نیازمند Authentication باید Header زیر ارسال شود:

```http
Authorization: Bearer <ACCESS_TOKEN>
```

مثال:

```http
Authorization: Bearer eyJhbGciOiJIUzI1Ni...
```

در Frontend فعلی، Access Token در `localStorage` با کلید:

```text
access_token
```

نگهداری می‌شود.

Refresh Token نیز با کلید:

```text
refresh_token
```

نگهداری می‌شود.

---

# 4. چرخه Authentication

جریان کلی Authentication:

```text
Login
  │
  ├── Access Token
  │
  └── Refresh Token
          │
          ▼
Access Token منقضی می‌شود
          │
          ▼
POST /users/token/refresh/
          │
          ▼
Access Token جدید
          │
          ▼
ادامه درخواست Frontend
```

اگر API پاسخ `401` یا `403` بدهد، Frontend باید در صورت معتبر بودن Refresh Token، Access Token جدید دریافت کند.

در کد فعلی نیز برای API وضعیت فروشگاه همین الگو استفاده شده است.

---

# 5. فهرست APIهای تأییدشده

در وضعیت فعلی پروژه، endpointهای زیر مستقیماً در کدهای Frontend استفاده شده‌اند:

| # | Method | Endpoint                                             | کاربرد                           |
| - | ------ | ---------------------------------------------------- | -------------------------------- |
| 1 | POST   | `/users/token/refresh/`                              | دریافت Access Token جدید         |
| 2 | POST   | `/shops/profile/complete/`                           | ثبت/تکمیل اطلاعات فروشگاه        |
| 3 | GET    | `/shops/profile/status/`                             | دریافت وضعیت پروفایل فروشگاه     |
| 4 | GET    | `/users/devices/`                                    | دریافت دستگاه‌ها / نشست‌های فعال |
| 5 | GET    | `/shop/customers/`                                   | دریافت لیست مشتریان فروشگاه      |
| 6 | GET    | `/sales/customers/{customer_id}/installments/`       | دریافت اقساط مشتری               |
| 7 | GET    | `/customers/shop/customers/{customer_id}/documents/` | دریافت مدارک مشتری               |
| 8 | PATCH  | `/sales/installments/{installment_id}/pay/`          | ثبت پرداخت یک قسط                |

---

# 6. API شماره 1 — Refresh Access Token

## Endpoint

```http
POST /users/token/refresh/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/users/token/refresh/
```

## کاربرد

زمانی استفاده می‌شود که Access Token منقضی شده باشد و Frontend بخواهد بدون Login مجدد، Access Token جدید دریافت کند.

## Authentication

این API برای Refresh کردن Token استفاده می‌شود و نباید Access Token منقضی‌شده برای آن الزامی باشد.

## Request Body

```json
{
  "refresh": "<REFRESH_TOKEN>"
}
```

## Response

Frontend انتظار دارد Response شامل فیلد زیر باشد:

```json
{
  "access": "<NEW_ACCESS_TOKEN>"
}
```

در کد فعلی، مقدار:

```javascript
response.data?.access
```

خوانده شده و سپس در:

```text
localStorage.access_token
```

ذخیره می‌شود.

## خطای احتمالی

اگر Refresh Token معتبر نباشد، Frontend باید کاربر را به Login برگرداند.

---

# 7. API شماره 2 — تکمیل پروفایل فروشگاه

## Endpoint

```http
POST /shops/profile/complete/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/shops/profile/complete/
```

## کاربرد

این API برای ثبت اطلاعات اولیه فروشگاه استفاده می‌شود.

این API در Frontend هنگام تکمیل فرم فروشگاه فراخوانی می‌شود.

## Authentication

**الزامی**

```http
Authorization: Bearer <ACCESS_TOKEN>
```

## Content-Type

```http
Content-Type: application/json
```

## Request Body

ساختار فعلی فرم:

```json
{
  "first_name": "مهراد",
  "last_name": "احمدی",
  "shop_name": "کافه قسطی مرکزی",
  "business_license_number": "1234567890123456",
  "shop_phone": "02122223333",
  "shop_address": "تهران، خیابان شریعتی، ...",
  "guild_category": "موبایل، کامپیوتر و دیجیتال"
}
```

## توضیح فیلدها

| Field                     | Type   | توضیح                |
| ------------------------- | ------ | -------------------- |
| `first_name`              | string | نام نماینده          |
| `last_name`               | string | نام خانوادگی نماینده |
| `shop_name`               | string | نام تجاری فروشگاه    |
| `business_license_number` | string | شماره جواز کسب       |
| `shop_phone`              | string | تلفن ثابت فروشگاه    |
| `shop_address`            | string | آدرس فروشگاه         |
| `guild_category`          | string | دسته‌بندی صنفی       |

## رفتار

بعد از موفقیت این API، Frontend وضعیت پروفایل فروشگاه را مجدداً دریافت می‌کند.

---

# 8. API شماره 3 — وضعیت پروفایل فروشگاه

## Endpoint

```http
GET /shops/profile/status/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/shops/profile/status/
```

## کاربرد

این API یکی از مهم‌ترین APIهای Dashboard فروشگاه است.

Frontend با استفاده از آن متوجه می‌شود:

* آیا فروشگاه ایجاد شده؟
* وضعیت فروشگاه چیست؟
* اطلاعات فروشگاه چیست؟
* آیا درخواست تأیید شده؟
* آیا درخواست در انتظار بررسی است؟
* آیا درخواست رد شده است؟

## Authentication

**الزامی**

```http
Authorization: Bearer <ACCESS_TOKEN>
```

## Response

ساختار مورد استفاده Backend/Frontend:

```json
{
  "has_shop": true,
  "status": "APPROVED",
  "shop": {
    "id": 1,
    "name": "کافه قسطی مرکزی"
  }
}
```

## وضعیت‌ها

### NOT_CREATED

فروشگاهی برای کاربر ایجاد نشده است.

Frontend باید فرم تکمیل اطلاعات فروشگاه را نمایش دهد.

---

### PENDING

درخواست فروشگاه ثبت شده ولی هنوز توسط دفتر مرکزی بررسی نشده است.

Frontend باید صفحه:

```text
درخواست شما در انتظار تأیید است
```

را نمایش دهد.

---

### REJECTED

درخواست فروشگاه رد شده است.

Frontend باید امکان ارسال مجدد اطلاعات را نمایش دهد.

---

### APPROVED

فروشگاه تأیید شده است.

Frontend می‌تواند Dashboard کامل فروشگاه را نمایش دهد.

در کد فعلی، وضعیت و اطلاعات فروشگاه از همین API اعمال می‌شوند.

---

# 9. API شماره 4 — دستگاه‌های فعال کاربر

## Endpoint

```http
GET /users/devices/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/users/devices/
```

## کاربرد

برای نمایش دستگاه‌ها / نشست‌هایی که در حال حاضر به حساب کاربر دسترسی دارند.

در Dashboard فروشگاه از این API برای بخش:

```text
مدیریت دستگاه‌های متصل
```

استفاده می‌شود.

## Authentication

**الزامی**

```http
Authorization: Bearer <ACCESS_TOKEN>
```

## Response مورد انتظار Frontend

Frontend می‌تواند Response را به صورت Array دریافت کند:

```json
[
  {
    "id": 1,
    "device_name": "Chrome - Linux",
    "ip_address": "192.168.1.10",
    "last_activity": "2026-08-01T20:30:00Z",
    "is_current": true
  }
]
```

یا در صورت Pagination:

```json
{
  "results": [
    {
      "id": 1,
      "device_name": "Chrome - Linux",
      "ip_address": "192.168.1.10",
      "last_activity": "2026-08-01T20:30:00Z",
      "is_current": true
    }
  ]
}
```

Frontend فعلی هر دو حالت Array و `results` را پشتیبانی می‌کند.

---

# 10. API شماره 5 — لیست مشتریان فروشگاه

## Endpoint

```http
GET /shop/customers/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/shop/customers/
```

## کاربرد

برای دریافت لیست مشتریان مربوط به فروشگاه / شعبه فعلی.

Frontend CRM از این API برای ساخت لیست مشتریان استفاده می‌کند.

## Authentication

**الزامی**

```http
Authorization: Bearer <ACCESS_TOKEN>
```

## Response

Frontend فعلی از فیلدهای زیر استفاده می‌کند:

```json
[
  {
    "id": 1,
    "full_name": "علی احمدی",
    "national_id": "0012345678",
    "father_name": "محمد",
    "mobile_number": "09121234567",
    "postal_code": "1234567890",
    "address": "تهران، ...",
    "occupation": "مهندس",
    "workplace_name": "شرکت ...",
    "workplace_phone": "02112345678",
    "workplace_address": "تهران، ...",
    "credit_score": 720,
    "created_at": "2026-07-20T10:30:00Z",
    "installment_status": "active",
    "months": 12,
    "paid_installments": 4
  }
]
```

Frontend فعلی این فیلدها را مستقیماً مصرف می‌کند.

## فیلدهای مهم

| Field                | توضیح                  |
| -------------------- | ---------------------- |
| `id`                 | شناسه مشتری            |
| `full_name`          | نام کامل               |
| `national_id`        | کد ملی                 |
| `father_name`        | نام پدر                |
| `mobile_number`      | شماره موبایل           |
| `postal_code`        | کد پستی                |
| `address`            | آدرس                   |
| `occupation`         | شغل                    |
| `workplace_name`     | محل کار                |
| `workplace_phone`    | تلفن محل کار           |
| `workplace_address`  | آدرس محل کار           |
| `credit_score`       | امتیاز اعتباری         |
| `created_at`         | تاریخ ایجاد مشتری      |
| `installment_status` | وضعیت قرارداد/اقساط    |
| `months`             | تعداد کل اقساط         |
| `paid_installments`  | تعداد اقساط پرداخت‌شده |

---

# 11. API شماره 6 — اقساط مشتری

## Endpoint

```http
GET /sales/customers/{customer_id}/installments/
```

مثال:

```http
GET /sales/customers/25/installments/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/sales/customers/25/installments/
```

## کاربرد

برای دریافت اطلاعات کامل قراردادها و اقساط یک مشتری.

Frontend زمانی که کاربر وارد تب:

```text
جدول و وضعیت اقساط ماهانه
```

می‌شود، این API را فراخوانی می‌کند.

## Authentication

**الزامی**

## Response

Frontend قابلیت دریافت Response به دو شکل را در نظر گرفته است.

### حالت Array

```json
[
  {
    "id": 10,
    "installments": [
      {
        "id": 100,
        "month_number": 1,
        "due_date": "2026-08-10",
        "amount": 5000000,
        "paid_amount": 0,
        "is_paid": false,
        "paid_at": null
      }
    ]
  }
]
```

### حالت Pagination

```json
{
  "results": [
    {
      "id": 10,
      "installments": [
        {
          "id": 100,
          "month_number": 1,
          "due_date": "2026-08-10",
          "amount": 5000000,
          "paid_amount": 0,
          "is_paid": false,
          "paid_at": null
        }
      ]
    }
  ]
}
```

Frontend اطلاعات `installments` را از تمام Sales دریافت کرده و به یک لیست واحد تبدیل می‌کند.

---

# 12. ساختار قسط

هر قسط در Frontend به شکل زیر مصرف می‌شود:

```json
{
  "id": 100,
  "month_number": 1,
  "due_date": "2026-08-10",
  "amount": 5000000,
  "paid_amount": 0,
  "is_paid": false,
  "paid_at": null
}
```

معنی فیلدها:

| Field          | توضیح               |
| -------------- | ------------------- |
| `id`           | شناسه قسط           |
| `month_number` | شماره قسط           |
| `due_date`     | تاریخ سررسید        |
| `amount`       | مبلغ قسط            |
| `paid_amount`  | مبلغ پرداخت‌شده     |
| `is_paid`      | آیا قسط پرداخت شده؟ |
| `paid_at`      | زمان پرداخت         |

---

# 13. API شماره 7 — مدارک مشتری

## Endpoint

```http
GET /customers/shop/customers/{customer_id}/documents/
```

مثال:

```http
GET /customers/shop/customers/25/documents/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/customers/shop/customers/25/documents/
```

## کاربرد

برای دریافت مدارک آپلودشده مشتری.

این API در تب:

```text
مدارک و ضمانت‌های بارگذاری شده
```

مصرف می‌شود.

## Authentication

**الزامی**

## Response

Frontend انتظار دارد Response یک Array باشد:

```json
[
  {
    "id": 1,
    "document_type": "national_id_front",
    "file_url": "http://127.0.0.1:8000/media/documents/national-id-front.jpg"
  },
  {
    "id": 2,
    "document_type": "national_id_back",
    "file_url": "http://127.0.0.1:8000/media/documents/national-id-back.jpg"
  },
  {
    "id": 3,
    "document_type": "pay_stub",
    "file_url": "http://127.0.0.1:8000/media/documents/pay-stub.jpg"
  },
  {
    "id": 4,
    "document_type": "birth_certificate",
    "file_url": "http://127.0.0.1:8000/media/documents/birth-certificate.jpg"
  }
]
```

Frontend فعلی چهار نوع مدرک را تشخیص می‌دهد:

```text
national_id_front
national_id_back
pay_stub
birth_certificate
```

---

# 14. API شماره 8 — ثبت پرداخت قسط

## Endpoint

```http
PATCH /sales/installments/{installment_id}/pay/
```

مثال:

```http
PATCH /sales/installments/100/pay/
```

Full URL:

```text
http://127.0.0.1:8000/api/v1/sales/installments/100/pay/
```

## کاربرد

برای ثبت پرداخت یک قسط.

Frontend این API را هنگام کلیک روی:

```text
ثبت پرداخت قسط
```

فراخوانی می‌کند.

## Authentication

**الزامی**

## Method

```http
PATCH
```

## Request Body

در Frontend فعلی Body خاصی ارسال نمی‌شود.

درخواست:

```http
PATCH /sales/installments/100/pay/
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json
```

## Response

Frontend می‌تواند اطلاعات زمان پرداخت را از یکی از ساختارهای زیر دریافت کند:

```json
{
  "installment": {
    "id": 100,
    "paid_at": "2026-08-01T12:30:00Z"
  }
}
```

یا:

```json
{
  "paid_at": "2026-08-01T12:30:00Z"
}
```

Frontend فعلی هر دو حالت را بررسی می‌کند.

---

# 15. جریان کامل اطلاعات مشتری

Frontend برای نمایش پرونده مشتری از چند API جداگانه استفاده می‌کند.

جریان کلی:

```text
GET /shop/customers/
        │
        ▼
نمایش لیست مشتریان
        │
        ▼
انتخاب مشتری
        │
        ├───────────────┐
        │               │
        ▼               ▼
تب اقساط             تب مدارک
        │               │
        ▼               ▼
GET /sales/          GET /customers/
customers/{id}/      shop/customers/
installments/        {id}/documents/
        │
        ▼
نمایش جدول اقساط
        │
        ▼
PATCH /sales/installments/{id}/pay/
        │
        ▼
ثبت پرداخت
```

---

# 16. جریان کامل پروفایل فروشگاه

```text
GET /shops/profile/status/
        │
        ▼
آیا فروشگاه وجود دارد؟
        │
   ┌────┴────┐
   │         │
  خیر       بله
   │         │
   ▼         ▼
نمایش فرم    بررسی status
             │
      ┌──────┼──────────┐
      │      │          │
   PENDING REJECTED  APPROVED
      │      │          │
      ▼      ▼          ▼
 انتظار   ارسال مجدد   Dashboard
```

اگر فروشگاه وجود نداشته باشد:

```http
POST /shops/profile/complete/
```

فراخوانی می‌شود.

---

# 17. مدیریت Expired Token

برای APIهای محافظت‌شده، Frontend باید این منطق را داشته باشد:

```text
Request
   │
   ▼
200 ───────────────► ادامه کار
   │
   │ 401 / 403
   ▼
Refresh Token
   │
   ├── موفق
   │     │
   │     ▼
   │  Access Token جدید
   │     │
   │     ▼
   │  تکرار Request
   │
   └── ناموفق
          │
          ▼
       Logout
```

این الگو در کد فعلی برای وضعیت فروشگاه و ثبت اطلاعات فروشگاه پیاده‌سازی شده است.

---

# 18. استاندارد Headerها

برای APIهای GET:

```http
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json
```

برای APIهای POST JSON:

```http
Authorization: Bearer <ACCESS_TOKEN>
Content-Type: application/json
```

برای مثال:

```http
POST /shops/profile/complete/
```

---

# 19. خطاهای مهم

Frontend باید حداقل وضعیت‌های HTTP زیر را مدیریت کند:

| Status | معنی                                     |
| ------ | ---------------------------------------- |
| `200`  | درخواست موفق                             |
| `201`  | ایجاد موفق Resource                      |
| `400`  | اطلاعات ارسال‌شده نامعتبر                |
| `401`  | Access Token نامعتبر/منقضی               |
| `403`  | کاربر اجازه انجام عملیات را ندارد        |
| `404`  | Resource پیدا نشد                        |
| `409`  | Conflict در داده                         |
| `422`  | Validation Error در صورت استفاده Backend |
| `500`  | خطای داخلی Backend                       |

---

# 20. Validation Error

در صورت Validation Error، Frontend نباید صرفاً یک پیام عمومی نمایش دهد.

ممکن است Backend پاسخی مشابه زیر ارسال کند:

```json
{
  "business_license_number": [
    "این شماره جواز قبلاً ثبت شده است."
  ],
  "shop_phone": [
    "شماره تلفن وارد شده معتبر نیست."
  ]
}
```

Frontend باید بتواند خطاهای Field-level را به کاربر نمایش دهد.

---

# 21. وضعیت کلی قرارداد اقساط

در اطلاعات مشتری، وضعیت اقساط می‌تواند برای Frontend به شکل زیر تفسیر شود:

```text
none
active
settled
```

در کد فعلی:

```text
installment_status = completed
        ↓
settled

installment_status = active
        ↓
active

سایر حالت‌ها
        ↓
none
```

همچنین در جدول اقساط، `is_paid` وضعیت هر قسط را مشخص می‌کند.

---

# 22. نکته مهم درباره APIهای پرداخت

ثبت پرداخت قسط فقط با تغییر State در Frontend انجام نمی‌شود.

Frontend باید حتماً API زیر را فراخوانی کند:

```http
PATCH /sales/installments/{installment_id}/pay/
```

سپس نتیجه API را مبنای وضعیت واقعی قرار دهد.

Frontend نباید صرفاً با:

```javascript
isPaid = true
```

وضعیت پرداخت را در UI تغییر دهد بدون اینکه Backend تأیید کرده باشد.

---

# 23. جدول مرجع سریع برای Frontend Developer

| API                                         | Method | Auth | کاربرد              |
| ------------------------------------------- | ------ | ---: | ------------------- |
| `/users/token/refresh/`                     | POST   |    ❌ | Refresh JWT         |
| `/shops/profile/complete/`                  | POST   |    ✅ | ثبت اطلاعات فروشگاه |
| `/shops/profile/status/`                    | GET    |    ✅ | وضعیت فروشگاه       |
| `/users/devices/`                           | GET    |    ✅ | دستگاه‌های فعال     |
| `/shop/customers/`                          | GET    |    ✅ | لیست مشتریان        |
| `/sales/customers/{id}/installments/`       | GET    |    ✅ | اقساط مشتری         |
| `/customers/shop/customers/{id}/documents/` | GET    |    ✅ | مدارک مشتری         |
| `/sales/installments/{id}/pay/`             | PATCH  |    ✅ | ثبت پرداخت قسط      |

---

# 24. APIهایی که در مستندات معماری قبلی پروژه مطرح شده‌اند

در طراحی اولیه V1 پروژه، دامنه API بزرگ‌تری نیز برای سیستم در نظر گرفته شده بود، شامل:

```text
Authentication
Users
Organizations / Shops
Customers
Customer Documents
Products
Categories
Brands
Sales
Approvals
Invoices
Installments
Payments
Settlements
```

همچنین در طراحی قبلی مواردی مانند:

```text
Login / Refresh / Logout
Users / Me
Organization Registration
Organization Approval / Rejection
Customer CRUD
Customer Documents
Sales
Sales Approval
Invoice Generation
Invoice PDF
Installment Plans
Payments
Settlements
```

به‌عنوان بخش‌های API پروژه تعریف شده بودند.

**اما این موارد را نباید Frontend Developer به‌عنوان Endpoint قطعی فعلی در نظر بگیرد مگر اینکه در Backend فعلی پروژه نیز وجودشان تأیید شده باشد.**

این سند در بخش‌های قبلی فقط Endpointهایی را به‌عنوان **API تأییدشده فعلی** معرفی کرده که در کدهای پروژه قابل مشاهده و استفاده هستند.

---

# 25. قرارداد مهم برای Frontend Developer

Frontend باید API را به‌عنوان Source of Truth در نظر بگیرد.

یعنی:

```text
Backend
   ↓
Database
   ↓
API
   ↓
Frontend
```

و نه:

```text
Frontend State
   ↓
فرض وضعیت سیستم
```

به‌خصوص در موارد زیر:

* وضعیت فروشگاه
* وضعیت تأیید مشتری
* وضعیت اقساط
* پرداخت قسط
* مدارک
* احراز هویت
* Session / Device

---

# 26. Endpointهای Dynamic

هرجا در URL مقدار زیر وجود دارد:

```text
{customer_id}
```

باید شناسه واقعی مشتری جایگزین شود.

مثال:

```text
/customers/shop/customers/25/documents/
```

و هرجا:

```text
{installment_id}
```

وجود دارد:

```text
/sales/installments/100/pay/
```

عدد `100` شناسه واقعی قسط است.

---

# 27. مثال استفاده در React

نمونه GET:

```javascript
const token = localStorage.getItem("access_token");

const response = await fetch(
  "http://127.0.0.1:8000/api/v1/shop/customers/",
  {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  }
);

const data = await response.json();
```

نمونه POST:

```javascript
const response = await fetch(
  "http://127.0.0.1:8000/api/v1/shops/profile/complete/",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      first_name: "مهراد",
      last_name: "احمدی",
      shop_name: "کافه قسطی مرکزی",
      business_license_number: "1234567890123456",
      shop_phone: "02122223333",
      shop_address: "تهران، خیابان شریعتی",
      guild_category: "موبایل و دیجیتال",
    }),
  }
);

const data = await response.json();
```

نمونه PATCH پرداخت قسط:

```javascript
const response = await fetch(
  `http://127.0.0.1:8000/api/v1/sales/installments/${installmentId}/pay/`,
  {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  }
);

const data = await response.json();
```

---

# 28. خلاصه برای شروع کار Frontend

اگر Frontend Developer فقط بخواهد سریع APIهای مورد نیاز Dashboard فعلی را بشناسد، این ترتیب را دنبال کند:

### Authentication

```text
POST /users/token/refresh/
```

### فروشگاه

```text
GET  /shops/profile/status/
POST /shops/profile/complete/
```

### مشتریان

```text
GET /shop/customers/
```

### پرونده مشتری

```text
GET /customers/shop/customers/{customer_id}/documents/
GET /sales/customers/{customer_id}/installments/
```

### پرداخت

```text
PATCH /sales/installments/{installment_id}/pay/
```

### امنیت حساب

```text
GET /users/devices/
```

---

# 29. وضعیت این سند

این مستند در حال حاضر بر اساس APIهایی تهیه شده که در کدهای موجود پروژه قابل مشاهده و استفاده هستند.

**اصل مهم:**

> هیچ Endpointی که صرفاً در طراحی اولیه پروژه مطرح شده ولی پیاده‌سازی فعلی آن در Backend تأیید نشده باشد، نباید توسط Frontend Developer به‌عنوان API نهایی استفاده شود.

در نتیجه این سند باید همراه با توسعه Backend به‌روزرسانی شود.

**نسخه فعلی API Contract: V1**
