# Business Flow

**Project:** CRM / ERP Installment Sales Platform

**Version:** 1.0

---

# 1. Introduction

This document describes the main business workflows of the CRM / ERP installment sales platform.

The purpose of this document is to define how different entities interact with each other during the lifecycle of the system.

The main workflow consists of:

1. Organization onboarding
2. Customer registration
3. Installment sales request
4. Approval process
5. Invoice generation
6. Installment management
7. Payment collection
8. Organization settlement

---

# 2. Organization Onboarding Flow

## Overview

Before a shop can sell through the platform, it must be registered and approved by the Central Office.

---

## Process

```
Organization Registration

        ↓

Submit Legal Information

        ↓

Upload Required Documents

        ↓

Waiting For Review

        ↓

Central Office Review

        ↓

Approved / Rejected
```

---

# Organization Status

## Pending

The organization has registered but has not been reviewed.

---

## Approved

The organization is allowed to operate.

---

## Rejected

The application has been rejected.

---

## Suspended

The organization was active but temporarily disabled.

---

# Approval Actions

Central Office can:

* Approve organization
* Reject organization
* Request additional documents
* Suspend organization

Every action must be recorded.

---

# 3. Credit Limit Assignment Flow

After organization approval:

```
Approved Organization

        ↓

Credit Evaluation

        ↓

Assign Credit Limit

        ↓

Organization Activated
```

---

Credit Limit Controls:

* Maximum active installment amount
* Maximum number of active customers
* Allowed sales volume

---

# 4. Customer Registration Flow

## Overview

Customers are registered by organizations.

---

Process:

```
Customer Visits Shop

        ↓

Organization Employee Registers Customer

        ↓

Customer Information Saved

        ↓

Required Documents Uploaded

        ↓

Customer Ready For Sales Request
```

---

Customer Information:

* Full name
* National ID
* Phone number
* Address
* Banking information
* Required verification documents

---

# 5. Sales Request Flow

## Overview

A sales request represents a customer's request to purchase products through installment payment.

---

Process:

```
Select Customer

        ↓

Select Products

        ↓

Calculate Total Amount

        ↓

Create Sales Request

        ↓

Submit For Approval

        ↓

Central Office Review
```

---

# Sales Request Status

## Draft

Request is created but not submitted.

---

## Pending

Waiting for Central Office decision.

---

## Approved

Request accepted.

---

## Rejected

Request declined.

---

## Cancelled

Request cancelled before completion.

---

## Completed

Sale lifecycle finished.

---

# 6. Sales Approval Flow

```
Sales Request Submitted

        ↓

Central Office Review

        ↓

Check Customer Information

        ↓

Check Credit Conditions

        ↓

Approve / Reject
```

---

Approval Criteria:

* Customer identity verification
* Organization credit limit
* Customer financial history
* Required documents
* Product information

---

# 7. Invoice Generation Flow

After sales approval:

```
Approved Sales Request

        ↓

Generate Invoice

        ↓

Create Invoice Items

        ↓

Create Installment Plan

        ↓

Complete Sale
```

---

Invoice Rules:

* Invoice number must be unique.
* Invoice cannot be deleted after issuing.
* Changes require audit logging.

---

# 8. Installment Creation Flow

After invoice creation:

```
Invoice

        ↓

Select Payment Terms

        ↓

Create Installment Plan

        ↓

Generate Installment Schedule
```

---

Installment Contains:

* Amount
* Due date
* Status
* Penalty information

---

# Installment Status

```
Pending

Paid

Overdue

Cancelled
```

---

# 9. Payment Flow

## Overview

Customers pay their installments according to the generated schedule.

---

Process:

```
Customer Payment

        ↓

Payment Verification

        ↓

Create Payment Record

        ↓

Update Installment Status

        ↓

Update Customer Account
```

---

Payment Methods:

* Online payment
* Bank transfer
* Manual payment registration

---

# 10. Settlement Flow

## Overview

The Central Office settles payments with organizations based on business rules.

---

Process:

```
Customer Payments Collected

        ↓

Calculate Organization Share

        ↓

Generate Settlement

        ↓

Approve Settlement

        ↓

Pay Organization
```

---

Settlement Information:

* Organization
* Related sales
* Amount
* Commission
* Payment status

---

# 11. Complete Sales Lifecycle

The complete lifecycle:

```
Organization Registration

        ↓

Organization Approval

        ↓

Credit Assignment

        ↓

Customer Registration

        ↓

Sales Request Creation

        ↓

Sales Approval

        ↓

Invoice Generation

        ↓

Installment Plan Creation

        ↓

Customer Payments

        ↓

Settlement
```

---

# 12. Exception Flows

## Rejected Organization

```
Registration

        ↓

Review

        ↓

Rejected

        ↓

Notify Organization
```

---

## Rejected Sales Request

```
Sales Request

        ↓

Review

        ↓

Rejected

        ↓

Notify Organization
```

---

## Overdue Payment

```
Installment Due Date Passed

        ↓

Mark As Overdue

        ↓

Apply Penalty (if configured)

        ↓

Send Notification
```

---

# 13. Workflow Design Principles

The system must follow these principles:

* Every status change must be recorded.
* Every approval must have a history.
* Financial records must never be permanently deleted.
* Important actions must create audit logs.
* Business rules must be handled in backend services.
* Frontend must not contain critical business logic.

---

# 14. Future Workflow Extensions

Possible future flows:

* Automated credit scoring
* Customer risk analysis
* Digital contract signing
* Online customer portal
* Automated payment reminders
* Warehouse delivery workflow
* Accounting synchronization

---
