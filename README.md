# CRM / ERP Installment Sales Platform

## Overview

This project is a CRM/ERP platform for installment sales of mobile phones, tablets, laptops, and digital products.

The platform connects three main actors:

- Central Office
- Shops (Agents)
- Customers

The Central Office manages shop verification, credit allocation, sales approval, installment management, and settlements.

Shops register customers, create sales requests, and sell products through the platform.

Customers purchase products using installment plans.

---

# Project Goals

- Centralized management of all sales
- Shop verification workflow
- Credit management
- Installment management
- Settlement management
- Financial reports
- Audit logs
- Multi-role access control
- Scalable architecture

---

# Main Business Flow

Shop Registration

↓

Shop Verification

↓

Credit Assignment

↓

Customer Visits Shop

↓

Create Sale Request

↓

Central Office Approval

↓

Invoice Generation

↓

Installment Plan

↓

Payments

↓

Settlement

---

# Technology Stack

Frontend

- React
- TypeScript
- Vite

Backend

- Django
- Django REST Framework
- PostgreSQL
- Redis (future)

Authentication

- JWT

---

# Planned Architecture

The backend follows Domain-Driven Design (DDD).

Main Domains:

- Accounts
- Organizations
- Customers
- Catalog
- Inventory
- Sales
- Approvals
- Billing
- Installments
- Payments
- Settlements
- Notifications
- Reports
- Audit
- Settings

---

# Documentation

See the docs folder.

- Vision
- Business Flow
- Use Cases
- Database Design
- API Design
- Roadmap

---

# Current Status

🟡 Design Phase

Business analysis is currently in progress before implementing the backend architecture.

---

# License

Private Project
