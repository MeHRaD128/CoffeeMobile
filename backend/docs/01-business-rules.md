# Business Rules

**Project:** CRM / ERP Installment Sales Platform

**Version:** 1.0

---

# 1. Introduction

This document defines the core business rules of the CRM / ERP platform.

These rules represent the business logic that governs how the system operates. Every database table, API endpoint, permission, and workflow must comply with these rules.

---

# 2. Business Overview

The platform is designed to manage installment sales of digital products such as:

* Mobile Phones
* Tablets
* Laptops
* Smart Watches
* Accessories
* Other Digital Products

The platform connects three main parties:

* Central Office
* Organizations (Shops)
* Customers

The Central Office acts as the financial authority and controls approvals, credit limits, settlements, and system administration.

---

# 3. Actors

## 3.1 Central Office

Responsible for:

* Managing the entire platform
* Approving organizations
* Managing users and permissions
* Assigning organization credit limits
* Reviewing sales requests
* Approving or rejecting installment requests
* Monitoring payments
* Managing settlements
* Viewing reports

---

## 3.2 Organization (Shop)

An organization represents an approved shop or sales agent.

An organization is allowed to:

* Register customers
* Create sales requests
* Upload customer documents
* View invoices
* Track installment plans
* Monitor settlements
* Manage employees

An organization is NOT allowed to:

* Approve installment requests
* Modify customer payment history
* Change system settings

---

## 3.3 Customer

A customer is the final buyer.

A customer can:

* Purchase products
* Sign installment agreements
* Pay installments
* View payment history

---

# 4. Organization Rules

* Every organization must be approved before using the system.
* Every organization has a unique registration record.
* Every organization has one approval status.
* Every organization has a configurable credit limit.
* An organization cannot create installment sales before approval.
* An organization may employ multiple users.
* Every organization must have at least one owner.

Organization Status:

* Pending
* Approved
* Rejected
* Suspended

---

# 5. User Rules

* Every user has exactly one account.
* Every user belongs to at least one organization or the Central Office.
* Authentication is required for every protected operation.
* User permissions are determined by assigned roles.
* Disabled users cannot access the system.

---

# 6. Customer Rules

* Every customer must have a unique National ID.
* A customer may have multiple sales requests.
* A customer may have multiple invoices.
* Customer documents are stored for verification.
* Customer information can only be modified by authorized users.

---

# 7. Product Rules

* Every product belongs to one category.
* Products may contain serial numbers (IMEI).
* Products may have warranty information.
* Products may have inventory records.
* Product prices may change over time.

---

# 8. Sales Rules

* Every sale starts as a Sales Request.
* A Sales Request belongs to exactly one organization.
* A Sales Request belongs to exactly one customer.
* A Sales Request contains one or more sale items.
* Every sale item references exactly one product.
* Sales cannot be finalized before approval.

Sales Request Status:

* Draft
* Pending
* Approved
* Rejected
* Cancelled
* Completed

---

# 9. Approval Rules

* Only Central Office users can approve requests.
* Every approval action must be logged.
* Rejected requests must contain a rejection reason.
* Approved requests become eligible for invoicing.

---

# 10. Invoice Rules

* Every approved sale generates one invoice.
* Every invoice belongs to one customer.
* Every invoice belongs to one organization.
* Invoice numbers must be unique.
* Issued invoices cannot be deleted.
* Cancelled invoices must remain in the system.

---

# 11. Installment Rules

* Every approved invoice may have one installment plan.
* Every installment plan contains one or more installments.
* Installments have due dates.
* Installments can be:

  * Pending
  * Paid
  * Overdue
  * Cancelled

Late payments may incur penalties.

---

# 12. Payment Rules

* Every payment belongs to exactly one installment.
* Payments must be recorded permanently.
* Payment records cannot be deleted.
* Payment receipts must be retained.
* Refunds must be tracked separately.

---

# 13. Settlement Rules

* Organizations receive settlements from the Central Office.
* Settlements are generated based on successful payments.
* Settlement history must remain immutable.
* Settlement reports must be available.

---

# 14. Security Rules

* Authentication is mandatory.
* Authorization is role-based.
* Sensitive operations must be audited.
* Passwords must never be stored in plain text.
* Every important action must be logged.

---

# 15. Audit Rules

The system must permanently store logs for:

* Login
* Logout
* User creation
* Organization approval
* Sales approval
* Invoice generation
* Payments
* Settlements
* Permission changes

Audit records must never be deleted.

---

# 16. General System Rules

* Soft Delete should be preferred over Hard Delete.
* All entities must include creation timestamps.
* All entities should include update timestamps.
* UUIDs may be used for public identifiers.
* Business logic must reside in the backend.
* APIs must remain stateless.
* Database integrity must be enforced using foreign keys and constraints.
* The system must be scalable and modular.

---

# 17. Future Extensions

The architecture should support future features including:

* Multi-branch organizations
* Multiple warehouses
* Multiple payment gateways
* Online customer portal
* Mobile applications
* Notification services
* Reporting dashboards
* Accounting integration
* AI-assisted credit scoring

---

# 18. Guiding Principles

The backend architecture should follow:

* Domain-Driven Design (DDD)
* Clean Architecture
* SOLID Principles
* RESTful API Design
* Modular Django Applications
* PostgreSQL Best Practices
* Scalable Database Design
