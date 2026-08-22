# ERD Version 1

**Project:** CRM / ERP Installment Sales Platform

**Database:** PostgreSQL

**Version:** 1.0

---

# 1. Database Design Principles

The database design follows these principles:

* Normalized relational database design
* Clear separation of business domains
* Foreign key based relationships
* Avoid duplicated data
* Soft delete where required
* Auditability of important actions
* Scalable structure for future extensions

---

# 2. Core Entities Overview

Main entities:

```
User

Role

Organization

OrganizationDocument

Customer

CustomerDocument

Category

Brand

Product

SaleRequest

SaleRequestItem

Approval

Invoice

InvoiceItem

InstallmentPlan

Installment

Payment

Settlement

AuditLog
```

---

# 3. Entity Relationships Overview

```
User
 |
 |
Organization
 |
 |
SaleRequest
 |
 +-------------+
 |             |
Customer    SaleRequestItem
                 |
                 |
              Product


SaleRequest
 |
 |
Approval


SaleRequest
 |
 |
Invoice
 |
 |
InstallmentPlan
 |
 |
Installment
 |
 |
Payment


Organization
 |
 |
Settlement
```

---

# 4. Accounts Domain

## User

Stores all system users.

```
User
----
id (PK)

username

email

phone

password

is_active

created_at

updated_at
```

Relationships:

```
User
 |
 | belongs to
 |
Organization
```

---

## Role

Defines user permissions.

```
Role
----
id (PK)

name

description
```

Relationship:

```
User
 |
 |
Role
```

---

# 5. Organization Domain

## Organization

Represents shops and sales agents.

```
Organization
-------------

id (PK)

name

phone

registration_number

status

credit_limit

created_at

updated_at
```

Status:

```
PENDING

APPROVED

REJECTED

SUSPENDED
```

Relationships:

```
Organization

1 -------- N

User
```

---

## OrganizationDocument

Stores legal documents.

```
OrganizationDocument
--------------------

id (PK)

organization_id (FK)

document_type

file

status

created_at
```

Relationship:

```
Organization

1 -------- N

OrganizationDocument
```

---

# 6. Customer Domain

## Customer

Stores final buyer information.

```
Customer
---------

id (PK)

national_id

first_name

last_name

phone

birth_date

address

created_at

updated_at
```

Relationships:

```
Customer

1 -------- N

SaleRequest
```

---

## CustomerDocument

Customer verification documents.

```
CustomerDocument
----------------

id (PK)

customer_id (FK)

document_type

file

created_at
```

Relationship:

```
Customer

1 -------- N

CustomerDocument
```

---

# 7. Product Catalog Domain

## Category

```
Category
--------

id (PK)

name

parent_id (FK)

created_at
```

Supports hierarchical categories.

Example:

```
Digital Products

    |
    Mobile

        |
        Smartphone
```

---

## Brand

```
Brand
-----

id (PK)

name
```

---

## Product

```
Product
-------

id (PK)

category_id (FK)

brand_id (FK)

name

description

price

has_serial

created_at
```

Relationships:

```
Category

1 -------- N

Product


Brand

1 -------- N

Product
```

---

# 8. Sales Domain

## SaleRequest

Main sales workflow entity.

```
SaleRequest
-----------

id (PK)

organization_id (FK)

customer_id (FK)

status

total_amount

created_by (FK User)

approved_by (FK User)

created_at

updated_at
```

Status:

```
DRAFT

PENDING

APPROVED

REJECTED

CANCELLED

COMPLETED
```

Relationships:

```
Organization

1 -------- N

SaleRequest


Customer

1 -------- N

SaleRequest
```

---

## SaleRequestItem

Products inside a sale.

```
SaleRequestItem
---------------

id (PK)

sale_request_id (FK)

product_id (FK)

quantity

unit_price

total_price
```

Relationships:

```
SaleRequest

1 -------- N

SaleRequestItem


Product

1 -------- N

SaleRequestItem
```

---

# 9. Approval Domain

## Approval

Stores approval history.

```
Approval
---------

id (PK)

entity_type

entity_id

status

approved_by (FK User)

comment

created_at
```

Status:

```
PENDING

APPROVED

REJECTED
```

---

# 10. Billing Domain

## Invoice

Generated after approval.

```
Invoice
-------

id (PK)

sale_request_id (FK)

customer_id (FK)

organization_id (FK)

invoice_number

total_amount

status

created_at
```

---

## InvoiceItem

```
InvoiceItem
-----------

id (PK)

invoice_id (FK)

product_id (FK)

quantity

price
```

Relationship:

```
Invoice

1 -------- N

InvoiceItem
```

---

# 11. Installment Domain

## InstallmentPlan

```
InstallmentPlan
---------------

id (PK)

invoice_id (FK)

number_of_installments

total_amount

created_at
```

---

## Installment

```
Installment
-----------

id (PK)

installment_plan_id (FK)

amount

due_date

status

paid_at
```

Status:

```
PENDING

PAID

OVERDUE

CANCELLED
```

---

# 12. Payment Domain

## Payment

```
Payment
-------

id (PK)

installment_id (FK)

amount

payment_method

transaction_id

paid_at
```

Relationship:

```
Installment

1 -------- N

Payment
```

---

# 13. Settlement Domain

## Settlement

Organization financial settlement.

```
Settlement
----------

id (PK)

organization_id (FK)

amount

status

created_at

paid_at
```

Relationship:

```
Organization

1 -------- N

Settlement
```

---

# 14. Audit Domain

## AuditLog

Tracks important system changes.

```
AuditLog
--------

id (PK)

user_id (FK)

action

model_name

object_id

description

created_at
```

---

# 15. Main Relationships Summary

```
User

N -------- 1

Organization


Organization

1 -------- N

SaleRequest


Customer

1 -------- N

SaleRequest


SaleRequest

1 -------- N

SaleRequestItem


Product

1 -------- N

SaleRequestItem


SaleRequest

1 -------- 1

Invoice


Invoice

1 -------- N

InvoiceItem


Invoice

1 -------- 1

InstallmentPlan


InstallmentPlan

1 -------- N

Installment


Installment

1 -------- N

Payment


Organization

1 -------- N

Settlement
```

---

# 16. Future Extensions

Possible future tables:

```
Warehouse

Stock

StockMovement

Notification

CreditScore

Contract

Signature

Delivery

AccountingTransaction
```

---

# 17. Design Status

Current status:

Version 1 - Initial Architecture

Before implementation:

* Validate relationships
* Review business rules
* Convert entities into Django Models
* Create migrations
