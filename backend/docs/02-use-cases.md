# Use Cases

**Project:** CRM / ERP Installment Sales Platform

**Version:** 1.0

---

# 1. Introduction

This document describes the functional capabilities (Use Cases) of each actor in the system.

Every feature implemented in the backend and frontend should be traceable to one or more use cases defined in this document.

---

# 2. Actors

The platform contains four primary actors:

* Central Office Administrator
* Organization Owner
* Organization Employee
* Customer

---

# 3. Central Office Administrator

The Central Office Administrator has full access to the platform.

## Organization Management

* View organization applications
* Approve organization
* Reject organization
* Suspend organization
* Reactivate organization
* Edit organization information
* Assign organization credit limit
* Manage organization contracts
* View organization activity

---

## Organization Users

* View organization users
* Create organization users
* Edit organization users
* Disable organization users
* Reset passwords
* Assign roles

---

## Customer Management

* View customers
* Search customers
* View customer documents
* Verify customer documents
* Block customer
* Unblock customer
* View customer purchase history

---

## Product Management

* Create product
* Edit product
* Delete product
* Manage categories
* Manage brands
* Manage warranties
* Manage pricing

---

## Inventory Management

* View inventory
* Add inventory
* Transfer inventory
* Adjust inventory
* View stock history

---

## Sales Management

* View sales requests
* Review sales requests
* Approve sales requests
* Reject sales requests
* Request additional documents
* View sales history

---

## Billing

* Generate invoice
* Cancel invoice
* Reprint invoice
* View invoices

---

## Installments

* Create installment plan
* Edit installment plan
* View installment plans
* Mark overdue installments
* Apply penalties

---

## Payments

* View payments
* Record payments
* Confirm payments
* Register refunds

---

## Settlements

* View settlements
* Generate settlement
* Approve settlement
* Export settlement reports

---

## Reports

* Sales reports
* Customer reports
* Organization reports
* Financial reports
* Installment reports
* Payment reports

---

## System Management

* Manage roles
* Manage permissions
* Manage system settings
* View audit logs
* View login history

---

# 4. Organization Owner

The Organization Owner manages the organization's daily operations.

---

## Organization

* View organization profile
* Update organization information
* Upload legal documents
* View approval status
* View assigned credit limit

---

## Employees

* Invite employee
* Edit employee
* Disable employee
* Assign employee role

---

## Customers

* Register customer
* Edit customer
* Upload customer documents
* Search customer
* View customer history

---

## Sales

* Create sales request
* Edit draft sales request
* Submit sales request
* Cancel draft request
* Track approval status

---

## Billing

* View invoices
* Print invoices

---

## Installments

* View installment schedules
* View overdue installments

---

## Payments

* View customer payments

---

## Settlements

* View settlement history
* Download settlement reports

---

# 5. Organization Employee

Organization Employees have limited permissions based on their assigned role.

Possible actions include:

* Register customers
* Create sales requests
* Upload documents
* Print invoices
* Search customers
* View payment status

Employees cannot:

* Approve requests
* Manage settlements
* Change organization settings

---

# 6. Customer

Customers are the end users of the installment system.

They may:

* View invoices
* View installment schedule
* View payment history
* Download receipts
* Update contact information

Future versions may allow:

* Online installment payment
* Customer dashboard
* Notification preferences

---

# 7. Common Use Cases

The following actions are available to authenticated users according to their permissions:

* Login
* Logout
* Change password
* Update profile
* Upload avatar
* Receive notifications

---

# 8. Approval Workflow

Organization Registration

↓

Pending Review

↓

Approved / Rejected

---

Sales Request

↓

Pending Review

↓

Approved / Rejected

↓

Invoice Generated

↓

Installment Plan Created

↓

Payments

↓

Settlement

---

# 9. Permission Strategy

Permissions are role-based.

Examples:

Central Office Administrator

* Full access

Organization Owner

* Full access within own organization

Organization Employee

* Limited organization access

Customer

* Personal information only

---

# 10. Future Use Cases

The platform is designed to support future modules including:

* Mobile application
* Accounting integration
* Warehouse management
* Customer credit scoring
* Digital signatures
* SMS verification
* Push notifications
* Multi-language support
* Multi-currency support
* Multi-branch organizations
* API integrations with external systems

---

# 11. Non-Functional Expectations

The system should provide:

* High availability
* Fast response times
* Secure authentication
* Role-based authorization
* Audit logging
* Scalability
* Modular architecture
* Easy maintenance
