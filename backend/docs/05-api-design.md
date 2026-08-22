# API Design

**Project:** CRM / ERP Installment Sales Platform

**Version:** 1.0

**Architecture:** REST API

**Backend:** Django REST Framework

---

# 1. API Principles

The API follows these principles:

* RESTful architecture
* JSON communication
* JWT authentication
* Role-based authorization
* Versioned endpoints
* Consistent response format
* Validation handled by backend
* Business logic separated from controllers

---

# 2. Base URL Structure

All APIs use the following structure:

```
/api/v1/
```

Example:

```
GET /api/v1/customers/
```

---

# 3. Authentication

Authentication is handled using JWT.

## Login

```
POST /api/v1/auth/login/
```

Request:

```json
{
    "phone": "09123456789",
    "password": "password"
}
```

Response:

```json
{
    "access": "jwt_access_token",
    "refresh": "jwt_refresh_token",
    "user": {
        "id": 1,
        "name": "User",
        "role": "organization_owner"
    }
}
```

---

## Refresh Token

```
POST /api/v1/auth/refresh/
```

---

## Logout

```
POST /api/v1/auth/logout/
```

---

# 4. Users API

## Get Current User

```
GET /api/v1/users/me/
```

---

## Update Profile

```
PATCH /api/v1/users/me/
```

---

## Manage Users

Admin only:

```
GET    /api/v1/users/
POST   /api/v1/users/

GET    /api/v1/users/{id}/
PATCH  /api/v1/users/{id}/
DELETE /api/v1/users/{id}/
```

---

# 5. Organizations API

## Register Organization

```
POST /api/v1/organizations/register/
```

---

## Organization List

Central Office:

```
GET /api/v1/organizations/
```

---

## Organization Detail

```
GET /api/v1/organizations/{id}/
```

---

## Approve Organization

```
POST /api/v1/organizations/{id}/approve/
```

---

## Reject Organization

```
POST /api/v1/organizations/{id}/reject/
```

---

## Update Credit Limit

```
PATCH /api/v1/organizations/{id}/credit/
```

---

# 6. Customers API

## Create Customer

```
POST /api/v1/customers/
```

---

## Customer List

```
GET /api/v1/customers/
```

---

## Customer Detail

```
GET /api/v1/customers/{id}/
```

---

## Upload Customer Document

```
POST /api/v1/customers/{id}/documents/
```

---

## Customer Sales History

```
GET /api/v1/customers/{id}/sales/
```

---

# 7. Catalog API

## Products

```
GET    /api/v1/products/
POST   /api/v1/products/

GET    /api/v1/products/{id}/
PATCH  /api/v1/products/{id}/
```

---

## Categories

```
GET  /api/v1/categories/

POST /api/v1/categories/
```

---

## Brands

```
GET  /api/v1/brands/

POST /api/v1/brands/
```

---

# 8. Sales API

Sales is the core business module.

---

## Create Sale Request

```
POST /api/v1/sales/
```

Request:

```json
{
    "customer": 10,
    "items": [
        {
            "product": 5,
            "quantity": 1
        }
    ]
}
```

---

## Sales List

```
GET /api/v1/sales/
```

---

## Sale Detail

```
GET /api/v1/sales/{id}/
```

---

## Submit Sale For Approval

```
POST /api/v1/sales/{id}/submit/
```

---

## Cancel Sale

```
POST /api/v1/sales/{id}/cancel/
```

---

# 9. Approval API

## Pending Approvals

Central Office:

```
GET /api/v1/approvals/pending/
```

---

## Approve Request

```
POST /api/v1/approvals/{id}/approve/
```

---

## Reject Request

```
POST /api/v1/approvals/{id}/reject/
```

Request:

```json
{
    "reason": "Customer documents are incomplete"
}
```

---

# 10. Invoice API

## Invoice List

```
GET /api/v1/invoices/
```

---

## Invoice Detail

```
GET /api/v1/invoices/{id}/
```

---

## Generate Invoice

```
POST /api/v1/invoices/generate/
```

---

## Download Invoice

```
GET /api/v1/invoices/{id}/pdf/
```

---

# 11. Installment API

## Installment Plan

```
GET /api/v1/installment-plans/{id}/
```

---

## Customer Installments

```
GET /api/v1/customers/{id}/installments/
```

---

## Overdue Installments

```
GET /api/v1/installments/overdue/
```

---

# 12. Payment API

## Create Payment

```
POST /api/v1/payments/
```

Request:

```json
{
    "installment": 15,
    "amount": 5000000
}
```

---

## Payment History

```
GET /api/v1/payments/
```

---

# 13. Settlement API

## Organization Settlements

```
GET /api/v1/settlements/
```

---

## Generate Settlement

```
POST /api/v1/settlements/generate/
```

---

# 14. Response Format

Successful response:

```json
{
    "success": true,
    "data": {},
    "message": "Operation completed successfully"
}
```

---

Error response:

```json
{
    "success": false,
    "errors": {
        "field": [
            "Error message"
        ]
    }
}
```

---

# 15. Permission Rules

## Central Office

Access:

* All organizations
* All customers
* All sales
* All financial data

## Organization Owner

Access:

* Own organization
* Own customers
* Own sales
* Own settlements

## Organization Employee

Access:

* Assigned operations only

## Customer

Access:

* Own data only

---

# 16. API Development Order

Implementation priority:

```
1. Authentication API

2. Organization API

3. Customer API

4. Product API

5. Sales API

6. Approval API

7. Invoice API

8. Installment API

9. Payment API

10. Settlement API
```

---

# 17. Future APIs

Future versions may include:

* Mobile application API
* Accounting integration API
* SMS gateway API
* Payment gateway API
* Warehouse API
* Notification API

---

# 18. Design Status

Current status:

Version 1 - Initial API Contract

Before implementation:

* Validate business requirements
* Create Django serializers
* Implement permissions
* Add automated tests
