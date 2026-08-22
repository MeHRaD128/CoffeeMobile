"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  User,
  Phone,
  FileText,
  CheckCircle,
  Clock,
  AlertTriangle,
  X,
  XCircle,
  CreditCard,
  Briefcase,
  Ban,
  Upload,
  ShieldCheck,
  Image as ImageIcon,
  Lock,
  RefreshCw,
  Edit,
  Trash2,
  ListChecks,
  Pen,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const CUSTOMERS_URL = `${API_BASE_URL}/customers/shop/customers/`;
const INSTALLMENTS_BASE_URL = `${API_BASE_URL}/sales/customers`;
const DOCUMENTS_BASE_URL = `${API_BASE_URL}/customers/shop/customers`;

/*
|--------------------------------------------------------------------------
| Helper functions
|--------------------------------------------------------------------------
*/

const getFileUrl = (file) => {
  if (!file) {
    return "";
  }

  if (typeof file === "string") {
    if (file.startsWith("http://") || file.startsWith("https://")) {
      return file;
    }
    return `http://127.0.0.1:8000${file.startsWith("/") ? "" : "/"}${file}`;
  }

  if (typeof file === "object") {
    const candidate =
      file.file_url ||
      file.url ||
      file.file ||
      file.fileUrl ||
      file.image ||
      file.photo;
    if (candidate) {
      if (typeof candidate === "string") {
        return getFileUrl(candidate);
      }
      if (typeof candidate === "object") {
        return getFileUrl(candidate);
      }
    }
    return "";
  }

  return "";
};

const getCheckStatusInfo = (status) => {
  switch (status) {
    case "APPROVED":
      return {
        label: "تأیید شده",
        className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/25",
        icon: CheckCircle,
      };

    case "REJECTED":
      return {
        label: "رد شده",
        className: "bg-red-500/10 text-red-600 border-red-500/25",
        icon: XCircle,
      };

    case "PENDING":
    default:
      return {
        label: "در انتظار بررسی",
        className: "bg-amber-500/10 text-amber-600 border-amber-500/25",
        icon: Clock,
      };
  }
};

const extractBackendError = (data) => {
  if (!data) return "خطای نامشخص از سرور دریافت شد.";
  if (typeof data === "string") return data;
  if (data.detail) return String(data.detail);
  if (data.message) return String(data.message);
  if (data.error) return String(data.error);

  if (typeof data === "object") {
    const firstError = Object.values(data).find(
      (val) => Array.isArray(val) && val.length > 0
    );
    if (firstError) return String(firstError[0]);
    const allErrors = Object.entries(data)
      .map(([field, msgs]) => {
        const msg = Array.isArray(msgs) ? msgs.join("، ") : String(msgs);
        return `${field}: ${msg}`;
      })
      .join(" | ");
    if (allErrors) return allErrors;
  }
  return "آپلود چک پرداختی با خطا مواجه شد.";
};

/*
|--------------------------------------------------------------------------
| Check Endpoints (based on backend urls.py)
|--------------------------------------------------------------------------
*/

const CHECKS_UPLOAD_URL = `${API_BASE_URL}/sales/checks/`;
const getChecksListUrl = (saleId) =>
  `${API_BASE_URL}/sales/sales/${saleId}/checks/`;
const getCheckUpdateUrl = (checkId) =>
  `${API_BASE_URL}/sales/checks/${checkId}/update/`;
const getCheckDeleteUrl = (checkId) =>
  `${API_BASE_URL}/sales/checks/${checkId}/delete/`;
const PENDING_CHECKS_URL = `${API_BASE_URL}/sales/checks/pending/`;
const getCheckReviewUrl = (checkId) =>
  `${API_BASE_URL}/sales/checks/${checkId}/review/`;

// Guarantee check endpoints based on the new API documentation
const getGuaranteeChecksListUrl = (customerId) =>
  `${API_BASE_URL}/customers/shop/customers/${customerId}/guarantee-checks/`;
const getGuaranteeCheckUploadUrl = (customerId) =>
  `${API_BASE_URL}/customers/shop/customers/${customerId}/guarantee-checks/`;
const getGuaranteeCheckDeleteUrl = (customerId, checkId) =>
  `${API_BASE_URL}/customers/shop/customers/${customerId}/guarantee-checks/${checkId}/`;

const CUSTOMER_FINANCIAL_PROFILE_URL = (customerId) =>
  `${API_BASE_URL}/customers/shop/customers/${customerId}/financial-profile/`;

const MAX_FILE_SIZE = 4 * 1024 * 1024;

/*
|--------------------------------------------------------------------------
| CRMView
|--------------------------------------------------------------------------
*/

export const CRMView = ({ glassStyle, customers, setCustomers }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [lightboxImage, setLightboxImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [installmentsLoading, setInstallmentsLoading] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [installmentsError, setInstallmentsError] = useState("");
  const [customerChecksLoading, setCustomerChecksLoading] = useState(false);
  const [guaranteeChecksLoading, setGuaranteeChecksLoading] = useState(false);
  const [customerChecksError, setCustomerChecksError] = useState("");
  const [guaranteeChecksError, setGuaranteeChecksError] = useState("");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInstallmentId, setSelectedInstallmentId] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [paymentTransactionId, setPaymentTransactionId] = useState("");
  const [paymentDescription, setPaymentDescription] = useState("");

  /*
  |--------------------------------------------------------------------------
  | Upload state
  |--------------------------------------------------------------------------
  */

  const [customerCheckUploading, setCustomerCheckUploading] = useState(false);

  const [guaranteeCheckUploading, setGuaranteeCheckUploading] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | Check upload forms state
  |--------------------------------------------------------------------------
  */

  // Each payment check: {
  //   selectedInstallmentId: number | null,
  //   manualInstallmentNumber: string,
  //   bankName: string,
  //   checkNumber: string,
  //   file: File | null,
  //   uploaded: boolean,
  //   fileUrl: string | null,
  //   isManualMode: boolean,
  // }
  const [paymentCheckForms, setPaymentCheckForms] = useState([]);

  // Guarantee check state
  const [guaranteeCheckNumber, setGuaranteeCheckNumber] = useState("");
  const [guaranteeBankName, setGuaranteeBankName] = useState("");
  const [guaranteeFile, setGuaranteeFile] = useState(null);

  /*
  |--------------------------------------------------------------------------
  | Payment checks fetched from API
  |--------------------------------------------------------------------------
  */

  const [customerPaymentChecks, setCustomerPaymentChecks] = useState([]);

  /*
  |--------------------------------------------------------------------------
  | Guarantee checks fetched from API
  |--------------------------------------------------------------------------
  */

  const [customerGuaranteeChecks, setCustomerGuaranteeChecks] = useState([]);

  /*
  |--------------------------------------------------------------------------
  | Edit mode state
  |--------------------------------------------------------------------------
  */

  const [editingCheckId, setEditingCheckId] = useState(null);
  const [editBankName, setEditBankName] = useState("");
  const [editCheckNumber, setEditCheckNumber] = useState("");
  const [editFile, setEditFile] = useState(null);

  /*
  |--------------------------------------------------------------------------
  | Theme
  |--------------------------------------------------------------------------
  */

  const isLight =
    glassStyle?.theme === "light" ||
    glassStyle?.theme === "white_light" ||
    glassStyle?.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";

  const textSecondary = isLight ? "text-slate-600" : "text-white/70";

  const textTertiary = isLight ? "text-slate-500" : "text-white/50";

  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";

  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

  const bgCard = isLight ? "bg-slate-950/5" : "bg-white/5";

  /*
  |--------------------------------------------------------------------------
  | Token
  |--------------------------------------------------------------------------
  */

  const getToken = () => {
    if (typeof window === "undefined") {
      return null;
    }

    return (
      localStorage.getItem("access") ||
      localStorage.getItem("access_token") ||
      localStorage.getItem("token")
    );
  };

  /*
  |--------------------------------------------------------------------------
  | Backend response helper
  |--------------------------------------------------------------------------
  */

  const parseResponse = async (response) => {
    const responseText = await response.text();

    if (!responseText) {
      return {};
    }

    try {
      return JSON.parse(responseText);
    } catch {
      return {
        detail: responseText,
      };
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Customer status
  |--------------------------------------------------------------------------
  */

  const getStatusInfo = (status) => {
    switch (status) {
      case "APPROVED":
        return {
          label: "مشخصات و مدارک تأیید شده",
          description: "مشخصات و مدارک مشتری توسط دفتر مرکزی تأیید شده است.",
          className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/25",
          icon: CheckCircle,
        };

      case "PENDING":
        return {
          label: "در انتظار تأیید",
          description:
            "اطلاعات مشتری ثبت شده اما هنوز توسط دفتر مرکزی تأیید نشده است.",
          className: "bg-amber-500/10 text-amber-600 border-amber-500/25",
          icon: Clock,
        };

      case "REJECTED":
        return {
          label: "رد شده",
          description: "اطلاعات یا مدارک مشتری توسط دفتر مرکزی تأیید نشده است.",
          className: "bg-red-500/10 text-red-600 border-red-500/25",
          icon: AlertTriangle,
        };

      case "SUSPENDED":
        return {
          label: "معلق",
          description:
            "وضعیت مشتری موقتاً معلق شده و دسترسی اقساطی غیرفعال است.",
          className: "bg-orange-500/10 text-orange-600 border-orange-500/25",
          icon: Ban,
        };

      default:
        return {
          label: "نامشخص",
          description: "وضعیت مشتری مشخص نیست.",
          className: "bg-slate-500/10 text-slate-500 border-slate-500/25",
          icon: AlertTriangle,
        };
    }
  };

  const isCustomerApproved = (customer) => {
    return customer?.status === "APPROVED";
  };

  /*
  |--------------------------------------------------------------------------
  | Checks
  |--------------------------------------------------------------------------
  */

  const hasPaymentChecks = (customer) => {
    if (customerPaymentChecks.length > 0) return true;
    return Boolean(
      customer?.checks?.paymentChecksUploaded ||
        customer?.paymentChecksUploaded ||
        customer?.payment_checks_uploaded ||
        customer?.checks?.paymentChecks?.length > 0
    );
  };

  const hasGuaranteeChecks = (customer) => {
    if (customerGuaranteeChecks.length > 0) return true;
    return Boolean(
      customer?.checks?.guaranteeChecksUploaded ||
        customer?.guaranteeChecksUploaded ||
        customer?.guarantee_checks_uploaded ||
        customer?.checks?.guaranteeChecks?.length > 0
    );
  };

  // Check if guarantee check is approved (for installments access)
  const isGuaranteeCheckApproved = (customer) => {
    if (customerGuaranteeChecks.length === 0) return false;
    // All guarantee checks must be approved
    return customerGuaranteeChecks.every(
      (check) => check.status === "APPROVED"
    );
  };

  const areChecksCompleted = (customer) => {
    // Only payment checks and guarantee checks with APPROVED status
    if (!isCustomerApproved(customer)) return false;
    if (!hasPaymentChecks(customer)) return false;
    if (!hasGuaranteeChecks(customer)) return false;
    // Guarantee check must be APPROVED, not just uploaded
    return isGuaranteeCheckApproved(customer);
  };

  /*
  |--------------------------------------------------------------------------
  | وضعیت کلی پرونده
  |--------------------------------------------------------------------------
  */

  const getOverallCustomerStatus = (customer) => {
    if (!customer) {
      return {
        key: "UNKNOWN",
        label: "نامشخص",
        description: "اطلاعات وضعیت مشتری در دسترس نیست.",
        className: "bg-slate-500/10 text-slate-600 border-slate-500/20",
        icon: AlertTriangle,
      };
    }

    if (customer.status === "PENDING") {
      return {
        key: "PENDING",
        label: "در انتظار تأیید دفتر مرکزی",
        description:
          "مشخصات و مدارک مشتری در انتظار بررسی و تأیید دفتر مرکزی است.",
        className: "bg-amber-500/10 text-amber-600 border-amber-500/20",
        icon: Clock,
      };
    }

    if (customer.status === "REJECTED") {
      return {
        key: "REJECTED",
        label: "پرونده رد شده",
        description:
          customer.rejectionReason ||
          "پرونده مشتری توسط دفتر مرکزی رد شده است.",
        className: "bg-red-500/10 text-red-600 border-red-500/20",
        icon: AlertTriangle,
      };
    }

    if (customer.status === "SUSPENDED") {
      return {
        key: "SUSPENDED",
        label: "پرونده معلق",
        description:
          customer.suspensionReason || "پرونده مشتری موقتاً معلق شده است.",
        className: "bg-orange-500/10 text-orange-600 border-orange-500/20",
        icon: Ban,
      };
    }

    if (customer.status === "APPROVED") {
      const paymentChecks = hasPaymentChecks(customer);
      const guaranteeChecks = hasGuaranteeChecks(customer);
      const guaranteeApproved = isGuaranteeCheckApproved(customer);

      if (!paymentChecks) {
        return {
          key: "PAYMENT_CHECKS_REQUIRED",
          label: "مشخصات و مدارک تأیید شده؛ چک‌های پرداختی بارگذاری نشده",
          description:
            "مشخصات و مدارک مشتری توسط دفتر مرکزی تأیید شده است، اما چک‌های پرداختی هنوز بارگذاری نشده‌اند.",
          className: "bg-blue-500/10 text-blue-700 border-blue-500/20",
          icon: CreditCard,
        };
      }

      if (!guaranteeChecks) {
        return {
          key: "GUARANTEE_CHECK_REQUIRED",
          label: "مشخصات و مدارک تأیید شده؛ چک ضمانت بارگذاری نشده",
          description:
            "چک‌های پرداختی ثبت شده‌اند، اما چک ضمانت هنوز بارگذاری نشده است.",
          className: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
          icon: ShieldCheck,
        };
      }

      if (!guaranteeApproved) {
        return {
          key: "GUARANTEE_CHECK_PENDING",
          label: "چک ضمانت در انتظار تأیید دفتر مرکزی",
          description:
            "چک ضمانت بارگذاری شده است، اما هنوز توسط دفتر مرکزی تأیید نشده است. برای فعال‌سازی اقساط نیاز به تأیید چک ضمانت است.",
          className: "bg-amber-500/10 text-amber-700 border-amber-500/20",
          icon: Clock,
        };
      }

      return {
        key: "INSTALLMENTS_READY",
        label: "پرونده کامل و آماده فعال‌سازی اقساط",
        description:
          "مشخصات، مدارک، چک‌های پرداختی و چک ضمانت مشتری تکمیل شده‌اند.",
        className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
        icon: CheckCircle,
      };
    }

    return getStatusInfo(customer.status);
  };

  /*
  |--------------------------------------------------------------------------
  | مرحله فعلی پرونده
  |--------------------------------------------------------------------------
  */

  const getCustomerProcessStep = (customer) => {
    if (!isCustomerApproved(customer)) {
      return "approval";
    }

    if (!hasPaymentChecks(customer)) {
      return "payment_checks";
    }

    if (!hasGuaranteeChecks(customer)) {
      return "guarantee_checks";
    }

    if (!isGuaranteeCheckApproved(customer)) {
      return "guarantee_checks_pending";
    }

    return "installments";
  };

  /*
  |--------------------------------------------------------------------------
  | دریافت لیست مشتریان
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(CUSTOMERS_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && {
            Authorization: `Bearer ${token}`,
          }),
        },
      });

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "خطا در دریافت لیست مشتریان"
        );
      }

      const customersList = Array.isArray(data) ? data : data.results || [];

      const normalizedCustomers = customersList.map((customer) => ({
        id: customer.id,

        name: customer.full_name,

        nationalId: customer.national_id,

        fatherName: customer.father_name || "",

        phone: customer.mobile_number,

        postalCode: customer.postal_code || "",

        address: customer.address || "",

        occupation: customer.occupation || "",

        workplaceName: customer.workplace_name || "",

        workplacePhone: customer.workplace_phone || "",

        workAddress: customer.workplace_address || "",

        creditScore: customer.credit_score || 0,

        createdAt: customer.created_at,

        status: customer.status || "PENDING",

        rejectionReason:
          customer.rejection_reason ||
          customer.reject_reason ||
          customer.status_reason ||
          "",

        suspensionReason:
          customer.suspension_reason || customer.status_reason || "",

        installmentStatus: customer.installment_status || "none",

        productName: customer.product_name || "بدون قرارداد اقساطی",

        planType: customer.plan_type || "-",

        totalAmount: Number(customer.total_amount || 0),

        downPayment: Number(customer.down_payment || 0),

        interestRate: Number(customer.interest_rate || 0),

        monthlyPayment: Number(customer.monthly_payment || 0),

        months: customer.months || 0,

        paidInstallments: customer.paid_installments || 0,

        installments: [],

        documents: [],

        checks: {
          paymentChecksUploaded: Boolean(
            customer.payment_checks_uploaded || customer.paymentChecksUploaded
          ),

          guaranteeChecksUploaded: Boolean(
            customer.guarantee_checks_uploaded ||
              customer.guaranteeChecksUploaded
          ),

          paymentChecks: Array.isArray(customer.payment_checks)
            ? customer.payment_checks
            : [],

          guaranteeChecks: Array.isArray(customer.guarantee_checks)
            ? customer.guarantee_checks
            : [],
        },
      }));

      setCustomers(normalizedCustomers);

      Promise.allSettled(
        normalizedCustomers.map((customer) =>
          fetchCustomerFinancialProfile(customer.id)
        )
      ).catch(() => {});
    } catch (error) {
      console.error("Fetch customers error:", error);

      setError(error.message || "دریافت اطلاعات مشتریان با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | دریافت پروفایل مالی مشتری (API جدید)
  |--------------------------------------------------------------------------
  */

  const fetchCustomerFinancialProfile = async (customerId) => {
    try {
      const token = getToken();
      const url = CUSTOMER_FINANCIAL_PROFILE_URL(customerId);
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        console.warn(
          "Financial profile fetch failed:",
          response.status,
          response.statusText
        );
        return;
      }

      const data = await parseResponse(response);

      setSelectedCustomer((prev) => {
        if (!prev || prev.id !== customerId) return prev;

        const credit = data.credit || {};
        const sale = data.sale || {};
        const installmentsSummary = data.installments || {};
        const payments = data.payments || {};
        const invoice = data.invoice || {};
        const banking = data.banking || {};
        const items = data.items || [];
        const checksSummary = data.checks || {};
        const salePlan = sale.plan || null;

        return {
          ...prev,
          creditScore: credit.credit_score ?? prev.creditScore,
          creditLimit: credit.credit_limit,
          usedCredit: credit.used_credit,
          availableCredit: credit.available_credit,

          totalAmount: sale.total_amount ?? prev.totalAmount,
          downPayment: sale.down_payment ?? prev.downPayment,
          interestRate: sale.interest_rate ?? prev.interestRate,
          monthlyPayment: sale.monthly_payment ?? prev.monthlyPayment,
          months: sale.months ?? prev.months,
          paidInstallments: sale.paid_installments ?? prev.paidInstallments,
          saleId: sale.id ?? sale.sale_id,
          saleStatus: sale.status,
          checksComplete: sale.checks_complete,
          checkStatus: sale.check_status,
          saleCreatedAt: sale.created_at,
          salePlan: salePlan,

          installmentsSummary,
          payments,
          invoice,
          banking,
          items,
          checksSummary,
        };
      });

      setCustomers((prevCustomers) =>
        prevCustomers.map((c) => {
          if (c.id !== customerId) return c;
          const credit = data.credit || {};
          const sale = data.sale || {};
          const salePlan = sale.plan || null;
          return {
            ...c,
            creditScore: credit.credit_score ?? c.creditScore,
            totalAmount: sale.total_amount ?? c.totalAmount,
            downPayment: sale.down_payment ?? c.downPayment,
            interestRate: sale.interest_rate ?? c.interestRate,
            monthlyPayment: sale.monthly_payment ?? c.monthlyPayment,
            months: sale.months ?? c.months,
            paidInstallments: sale.paid_installments ?? c.paidInstallments,
            salePlan: salePlan,
            saleId: sale.id ?? sale.sale_id,
          };
        })
      );
    } catch (error) {
      console.error("Fetch financial profile error:", error);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | دریافت اقساط
  |--------------------------------------------------------------------------
  */

  const fetchCustomerInstallments = async (customerId) => {
    if (!selectedCustomer) {
      return;
    }

    try {
      setInstallmentsLoading(true);
      setInstallmentsError("");

      const token = getToken();

      const response = await fetch(
        `${INSTALLMENTS_BASE_URL}/${customerId}/installments/`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },
        }
      );

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "دریافت اطلاعات اقساط با خطا مواجه شد."
        );
      }

      const sales = Array.isArray(data) ? data : data.results || [];

      const installments = sales.flatMap((sale) => sale.installments || []);

      const paidInstallments = installments.filter(
        (installment) => installment.is_paid === true
      ).length;

      const totalInstallments = installments.length;

      const normalizedInstallments = installments.map((installment, index) => ({
        id: installment.id,

        monthNumber: installment.month_number || index + 1,

        dueDate: installment.due_date || "-",

        amount: Number(installment.amount || 0),

        paidAmount: Number(installment.paid_amount || 0),

        isPaid: installment.is_paid === true,

        paidAt: installment.paid_at || null,
      }));

      const installmentStatus =
        totalInstallments > 0 && paidInstallments === totalInstallments
          ? "settled"
          : totalInstallments > 0
          ? "active"
          : "none";

      setSelectedCustomer((previousCustomer) => {
        if (!previousCustomer) {
          return previousCustomer;
        }

        return {
          ...previousCustomer,

          installments: normalizedInstallments,

          paidInstallments,

          months: totalInstallments,

          installmentStatus,
        };
      });

      setCustomers((previousCustomers) =>
        previousCustomers.map((customer) => {
          if (customer.id !== customerId) {
            return customer;
          }

          return {
            ...customer,

            installments: normalizedInstallments,

            paidInstallments,

            months: totalInstallments,

            installmentStatus,
          };
        })
      );
    } catch (error) {
      console.error("Fetch installments error:", error);

      setInstallmentsError(
        error.message || "دریافت جدول اقساط با خطا مواجه شد."
      );
    } finally {
      setInstallmentsLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | دریافت مدارک و چک‌ها (legacy - kept for documents)
  |--------------------------------------------------------------------------
  */

  const fetchCustomerDocuments = async (customerId) => {
    try {
      setDocumentsLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(
        `${DOCUMENTS_BASE_URL}/${customerId}/documents/`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },
        }
      );

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "خطا در دریافت مدارک مشتری"
        );
      }

      const documentsArray = Array.isArray(data)
        ? data
        : Array.isArray(data?.documents)
        ? data.documents
        : Array.isArray(data?.results)
        ? data.results
        : [];

      const customerDocuments = documentsArray
        .filter(
          (document) =>
            document && (document.file_url || document.url || document.file)
        )
        .map((document) => ({
          id: document.id,

          documentType: document.document_type || document.type || "unknown",

          documentTypeDisplay:
            document.document_type_display ||
            document.type_display ||
            document.document_type ||
            document.type ||
            "مدرک",

          fileUrl: document.file_url || document.url || document.file || null,

          status: document.status || "PENDING",

          uploadedAt: document.uploaded_at || document.created_at || null,

          createdAt: document.created_at || null,

          title:
            document.title ||
            document.name ||
            document.document_type_display ||
            document.document_type ||
            "مدرک",

          description: document.description || "",

          rejectionReason:
            document.rejection_reason || document.reject_reason || "",
        }));

      setSelectedCustomer((previousCustomer) => {
        if (!previousCustomer) {
          return previousCustomer;
        }

        return {
          ...previousCustomer,
          documents: customerDocuments,
        };
      });

      setCustomers((previousCustomers) =>
        previousCustomers.map((customer) => {
          if (customer.id !== customerId) {
            return customer;
          }

          return {
            ...customer,
            documents: customerDocuments,
          };
        })
      );
    } catch (error) {
      console.error("Fetch documents error:", error);

      setError(error.message || "دریافت مدارک مشتری با خطا مواجه شد.");
    } finally {
      setDocumentsLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | دریافت چک‌های پرداختی (با API جدید)
  |--------------------------------------------------------------------------
  */

  const fetchPaymentChecks = async (saleId) => {
    if (!saleId) {
      setCustomerChecksError("شناسه فروش برای دریافت چک‌ها موجود نیست.");
      return;
    }

    try {
      setCustomerChecksLoading(true);
      setCustomerChecksError("");

      const token = getToken();
      const response = await fetch(getChecksListUrl(saleId), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const data = await parseResponse(response);
      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "دریافت چک‌ها با خطا مواجه شد."
        );
      }

      const checks = Array.isArray(data) ? data : data.results || [];
      setCustomerPaymentChecks(checks);

      setSelectedCustomer((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          checks: {
            ...prev.checks,
            paymentChecksUploaded: checks.length > 0,
            paymentChecks: checks,
          },
        };
      });

      setCustomers((prevCustomers) =>
        prevCustomers.map((c) => {
          if (c.id !== selectedCustomer?.id) return c;
          return {
            ...c,
            checks: {
              ...c.checks,
              paymentChecksUploaded: checks.length > 0,
              paymentChecks: checks,
            },
          };
        })
      );
    } catch (error) {
      console.error("Fetch payment checks error:", error);
      setCustomerChecksError(
        error.message || "دریافت چک‌های پرداختی با خطا مواجه شد."
      );
    } finally {
      setCustomerChecksLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | دریافت چک‌های ضمانت (با API جدید)
  |--------------------------------------------------------------------------
  */

  const fetchGuaranteeChecks = async (customerId) => {
    if (!customerId) {
      setGuaranteeChecksError("شناسه مشتری برای دریافت چک ضمانت موجود نیست.");
      return;
    }

    try {
      setGuaranteeChecksLoading(true);
      setGuaranteeChecksError("");

      const token = getToken();
      const response = await fetch(getGuaranteeChecksListUrl(customerId), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const data = await parseResponse(response);
      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "دریافت چک ضمانت با خطا مواجه شد."
        );
      }

      // The API might return an object with results or directly an array
      const checks = Array.isArray(data) ? data : data.results || [];
      setCustomerGuaranteeChecks(checks);

      setSelectedCustomer((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          checks: {
            ...prev.checks,
            guaranteeChecksUploaded: checks.length > 0,
            guaranteeChecks: checks,
          },
        };
      });

      setCustomers((prevCustomers) =>
        prevCustomers.map((c) => {
          if (c.id !== customerId) return c;
          return {
            ...c,
            checks: {
              ...c.checks,
              guaranteeChecksUploaded: checks.length > 0,
              guaranteeChecks: checks,
            },
          };
        })
      );
    } catch (error) {
      console.error("Fetch guarantee checks error:", error);
      setGuaranteeChecksError(
        error.message || "دریافت چک ضمانت با خطا مواجه شد."
      );
    } finally {
      setGuaranteeChecksLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Synchronize forms with installments and existing checks
  |--------------------------------------------------------------------------
  */

  const syncPaymentCheckForms = (installmentsList, existingChecks) => {
    if (!installmentsList || installmentsList.length === 0) {
      setPaymentCheckForms([]);
      return;
    }

    const existingChecksMap = {};
    existingChecks.forEach((check) => {
      if (check.installment?.id) {
        existingChecksMap[check.installment.id] = check;
      } else if (check.installment_id) {
        existingChecksMap[check.installment_id] = check;
      }
    });

    const currentFormsMap = {};
    paymentCheckForms.forEach((form) => {
      if (!form.uploaded) {
        currentFormsMap[
          form.selectedInstallmentId || form.manualInstallmentNumber
        ] = form;
      }
    });

    const newForms = installmentsList.map((inst) => {
      const existing = existingChecksMap[inst.id];
      const current = currentFormsMap[inst.id];

      if (existing) {
        return {
          selectedInstallmentId: inst.id,
          manualInstallmentNumber: "",
          bankName: existing.bank_name || "",
          checkNumber: existing.check_number || "",
          file: null,
          uploaded: true,
          fileUrl: existing.file_url || existing.url || null,
          isManualMode: false,
        };
      } else {
        return {
          selectedInstallmentId: inst.id,
          manualInstallmentNumber: "",
          bankName: current?.bankName || "",
          checkNumber: current?.checkNumber || "",
          file: current?.file || null,
          uploaded: false,
          fileUrl: null,
          isManualMode: false,
        };
      }
    });

    setPaymentCheckForms(newForms);
  };

  // Effect to sync forms when installments or checks change
  useEffect(() => {
    if (activeTab !== "customer_checks") return;
    if (!selectedCustomer) return;

    const installmentsList = selectedCustomer.installments || [];
    if (installmentsList.length === 0) {
      setPaymentCheckForms([]);
      return;
    }

    syncPaymentCheckForms(installmentsList, customerPaymentChecks);
  }, [selectedCustomer?.installments, customerPaymentChecks, activeTab]);

  /*
  |--------------------------------------------------------------------------
  | Check Upload Form Helpers
  |--------------------------------------------------------------------------
  */

  const getFilePreview = (file) => {
    if (!file) {
      return null;
    }
    return URL.createObjectURL(file);
  };

  const handlePaymentCheckFileSelect = (index, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      setCustomerChecksError(
        "فرمت فایل مجاز نیست. فقط JPG، PNG یا PDF مجاز است."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setCustomerChecksError("حجم فایل نباید بیشتر از ۴ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setCustomerChecksError("");
    setPaymentCheckForms((prev) =>
      prev.map((form, i) => (i === index ? { ...form, file } : form))
    );
  };

  const removePaymentCheckFile = (index) => {
    setPaymentCheckForms((prev) =>
      prev.map((form, i) => (i === index ? { ...form, file: null } : form))
    );
  };

  const handlePaymentCheckBankChange = (index, value) => {
    setPaymentCheckForms((prev) =>
      prev.map((form, i) => (i === index ? { ...form, bankName: value } : form))
    );
  };

  const handlePaymentCheckNumberChange = (index, value) => {
    setPaymentCheckForms((prev) =>
      prev.map((form, i) =>
        i === index ? { ...form, checkNumber: value } : form
      )
    );
  };

  const handleInstallmentModeToggle = (index, isManual) => {
    setPaymentCheckForms((prev) =>
      prev.map((form, i) =>
        i === index ? { ...form, isManualMode: isManual } : form
      )
    );
  };

  const handleInstallmentSelect = (index, value) => {
    setPaymentCheckForms((prev) =>
      prev.map((form, i) =>
        i === index
          ? { ...form, selectedInstallmentId: parseInt(value) || null }
          : form
      )
    );
  };

  const handleManualInstallmentChange = (index, value) => {
    setPaymentCheckForms((prev) =>
      prev.map((form, i) =>
        i === index ? { ...form, manualInstallmentNumber: value } : form
      )
    );
  };

  // Guarantee check handlers
  const handleGuaranteeFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      setGuaranteeChecksError(
        "فرمت فایل مجاز نیست. فقط JPG، PNG یا PDF مجاز است."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setGuaranteeChecksError("حجم فایل نباید بیشتر از ۴ مگابایت باشد.");
      event.target.value = "";
      return;
    }

    setGuaranteeChecksError("");
    setGuaranteeFile(file);
  };

  const removeGuaranteeFile = () => {
    setGuaranteeFile(null);
  };

  /*
  |--------------------------------------------------------------------------
  | Upload payment check
  |--------------------------------------------------------------------------
  */

  const uploadPaymentCheck = async (index) => {
    const form = paymentCheckForms[index];
    if (!form || !form.file) {
      setCustomerChecksError("لطفاً تصویر چک را انتخاب کنید.");
      return;
    }

    if (!form.bankName?.trim()) {
      setCustomerChecksError("لطفاً نام بانک را وارد کنید.");
      return;
    }

    if (!form.checkNumber?.trim()) {
      setCustomerChecksError("لطفاً شماره چک را وارد کنید.");
      return;
    }

    if (!selectedCustomer) {
      return;
    }

    if (!isCustomerApproved(selectedCustomer)) {
      setCustomerChecksError("ابتدا باید مشتری توسط دفتر مرکزی تأیید شود.");
      return;
    }

    const saleId = selectedCustomer.saleId || selectedCustomer?.sale?.id;
    if (!saleId) {
      setCustomerChecksError("شناسه فروش اقساطی مشتری پیدا نشد.");
      return;
    }

    let installmentId = null;

    if (form.isManualMode) {
      const manualNumber = parseInt(form.manualInstallmentNumber);
      if (isNaN(manualNumber) || manualNumber <= 0) {
        setCustomerChecksError("شماره قسط وارد شده معتبر نیست.");
        return;
      }

      const installmentsList = selectedCustomer.installments || [];
      const matched = installmentsList.find(
        (inst) => inst.monthNumber === manualNumber
      );
      if (matched) {
        installmentId = matched.id;
      } else {
        setCustomerChecksError(
          `قسط شماره ${manualNumber} در لیست اقساط این مشتری وجود ندارد.`
        );
        return;
      }
    } else {
      if (!form.selectedInstallmentId) {
        setCustomerChecksError("لطفاً یک قسط را از لیست انتخاب کنید.");
        return;
      }
      installmentId = form.selectedInstallmentId;
    }

    if (!installmentId) {
      setCustomerChecksError("شناسه قسط مشخص نشده است.");
      return;
    }

    try {
      setCustomerCheckUploading(true);
      setCustomerChecksError("");

      const token = getToken();
      const formData = new FormData();

      formData.append("sale_id", String(saleId));
      formData.append("check_type", "INSTALLMENT");
      formData.append("installment_id", String(installmentId));
      formData.append("bank_name", form.bankName.trim());
      formData.append("check_number", form.checkNumber.trim());
      formData.append("file", form.file);

      const response = await fetch(CHECKS_UPLOAD_URL, {
        method: "POST",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: formData,
      });

      const data = await parseResponse(response);
      if (!response.ok) {
        const errorMsg = extractBackendError(data);
        throw new Error(errorMsg);
      }

      await fetchPaymentChecks(saleId);
    } catch (error) {
      console.error("Upload payment check error:", error);
      setCustomerChecksError(
        error.message || "آپلود چک پرداختی با خطا مواجه شد."
      );
    } finally {
      setCustomerCheckUploading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Upload all payment checks
  |--------------------------------------------------------------------------
  */

  const uploadAllPaymentChecks = async () => {
    const missingFile = paymentCheckForms.some((f) => !f.file && !f.uploaded);
    if (missingFile) {
      setCustomerChecksError("لطفاً برای تمام اقساط تصویر چک را انتخاب کنید.");
      return;
    }

    const missingBank = paymentCheckForms.some(
      (f) => !f.bankName?.trim() && !f.uploaded
    );
    if (missingBank) {
      setCustomerChecksError("لطفاً نام بانک را برای تمام چک‌ها وارد کنید.");
      return;
    }

    const missingNumber = paymentCheckForms.some(
      (f) => !f.checkNumber?.trim() && !f.uploaded
    );
    if (missingNumber) {
      setCustomerChecksError("لطفاً شماره چک را برای تمام چک‌ها وارد کنید.");
      return;
    }

    for (let i = 0; i < paymentCheckForms.length; i++) {
      const form = paymentCheckForms[i];
      if (!form.uploaded) {
        await uploadPaymentCheck(i);
        if (customerChecksError) break;
      }
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Update a rejected check (PATCH /api/v1/sales/checks/{check_id}/update/)
  |--------------------------------------------------------------------------
  */

  const updateCheck = async (checkId) => {
    if (!editBankName.trim()) {
      setCustomerChecksError("لطفاً نام بانک را وارد کنید.");
      return;
    }
    if (!editCheckNumber.trim()) {
      setCustomerChecksError("لطفاً شماره چک را وارد کنید.");
      return;
    }
    if (!editFile) {
      setCustomerChecksError("لطفاً تصویر جدید چک را انتخاب کنید.");
      return;
    }

    try {
      setCustomerCheckUploading(true);
      setCustomerChecksError("");

      const token = getToken();
      const formData = new FormData();
      formData.append("bank_name", editBankName.trim());
      formData.append("check_number", editCheckNumber.trim());
      formData.append("file", editFile);

      const response = await fetch(getCheckUpdateUrl(checkId), {
        method: "PATCH",
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: formData,
      });

      const data = await parseResponse(response);
      if (!response.ok) {
        const errorMsg = extractBackendError(data);
        throw new Error(errorMsg);
      }

      setEditingCheckId(null);
      setEditBankName("");
      setEditCheckNumber("");
      setEditFile(null);

      const saleId = selectedCustomer?.saleId || selectedCustomer?.sale?.id;
      if (saleId) {
        await fetchPaymentChecks(saleId);
      }
    } catch (error) {
      console.error("Update check error:", error);
      setCustomerChecksError(error.message || "ویرایش چک با خطا مواجه شد.");
    } finally {
      setCustomerCheckUploading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Delete a check (DELETE /api/v1/sales/checks/{check_id}/delete/)
  |--------------------------------------------------------------------------
  */

  const deleteCheck = async (checkId) => {
    if (!window.confirm("آیا از حذف این چک اطمینان دارید؟")) return;

    try {
      setCustomerChecksLoading(true);
      setCustomerChecksError("");

      const token = getToken();
      const response = await fetch(getCheckDeleteUrl(checkId), {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const data = await parseResponse(response);
      if (!response.ok) {
        const errorMsg = extractBackendError(data);
        throw new Error(errorMsg);
      }

      const saleId = selectedCustomer?.saleId || selectedCustomer?.sale?.id;
      if (saleId) {
        await fetchPaymentChecks(saleId);
      }
    } catch (error) {
      console.error("Delete check error:", error);
      setCustomerChecksError(error.message || "حذف چک با خطا مواجه شد.");
    } finally {
      setCustomerChecksLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Delete a guarantee check (DELETE /api/v1/customers/shop/customers/{customer_id}/guarantee-checks/{check_id}/)
  |--------------------------------------------------------------------------
  */

  const deleteGuaranteeCheck = async (checkId) => {
    if (!window.confirm("آیا از حذف این چک ضمانت اطمینان دارید؟")) return;

    if (!selectedCustomer) {
      setGuaranteeChecksError("مشتری انتخاب نشده است.");
      return;
    }

    try {
      setGuaranteeChecksLoading(true);
      setGuaranteeChecksError("");

      const token = getToken();
      const response = await fetch(
        getGuaranteeCheckDeleteUrl(selectedCustomer.id, checkId),
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        }
      );

      if (!response.ok) {
        const data = await parseResponse(response);
        const errorMsg = extractBackendError(data);
        throw new Error(errorMsg);
      }

      await fetchGuaranteeChecks(selectedCustomer.id);
    } catch (error) {
      console.error("Delete guarantee check error:", error);
      setGuaranteeChecksError(error.message || "حذف چک ضمانت با خطا مواجه شد.");
    } finally {
      setGuaranteeChecksLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Start editing a check
  |--------------------------------------------------------------------------
  */

  const startEditing = (check) => {
    setEditingCheckId(check.id);
    setEditBankName(check.bank_name || "");
    setEditCheckNumber(check.check_number || "");
    setEditFile(null);
    setCustomerChecksError("");
  };

  const cancelEditing = () => {
    setEditingCheckId(null);
    setEditBankName("");
    setEditCheckNumber("");
    setEditFile(null);
    setCustomerChecksError("");
  };

  const handleEditFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    if (!allowedTypes.includes(file.type)) {
      setCustomerChecksError(
        "فرمت فایل مجاز نیست. فقط JPG، PNG یا PDF مجاز است."
      );
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setCustomerChecksError("حجم فایل نباید بیشتر از ۴ مگابایت باشد.");
      e.target.value = "";
      return;
    }

    setEditFile(file);
  };

  /*
  |--------------------------------------------------------------------------
  | Upload guarantee check (using new API)
  |--------------------------------------------------------------------------
  */

  const uploadGuaranteeCheck = async () => {
    if (!guaranteeFile) {
      setGuaranteeChecksError("لطفاً تصویر چک ضمانت را انتخاب کنید.");
      return;
    }

    if (!guaranteeCheckNumber.trim()) {
      setGuaranteeChecksError("لطفاً شماره چک ضمانت را وارد کنید.");
      return;
    }

    if (!guaranteeBankName.trim()) {
      setGuaranteeChecksError("لطفاً نام بانک را وارد کنید.");
      return;
    }

    if (!selectedCustomer) {
      setGuaranteeChecksError("مشتری انتخاب نشده است.");
      return;
    }

    if (!isCustomerApproved(selectedCustomer)) {
      setGuaranteeChecksError("ابتدا باید مشتری توسط دفتر مرکزی تأیید شود.");
      return;
    }

    if (!hasPaymentChecks(selectedCustomer)) {
      setGuaranteeChecksError("ابتدا باید چک‌های پرداختی را بارگذاری کنید.");
      return;
    }

    try {
      setGuaranteeCheckUploading(true);
      setGuaranteeChecksError("");

      const token = getToken();
      const formData = new FormData();

      formData.append("check_number", guaranteeCheckNumber.trim());
      formData.append("bank_name", guaranteeBankName.trim());
      formData.append("file", guaranteeFile);

      const response = await fetch(
        getGuaranteeCheckUploadUrl(selectedCustomer.id),
        {
          method: "POST",
          headers: {
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: formData,
        }
      );

      const data = await parseResponse(response);
      if (!response.ok) {
        const errorMsg = extractBackendError(data);
        throw new Error(errorMsg);
      }

      // Reset form
      setGuaranteeCheckNumber("");
      setGuaranteeBankName("");
      setGuaranteeFile(null);

      // Refresh guarantee checks list
      await fetchGuaranteeChecks(selectedCustomer.id);
    } catch (error) {
      console.error("Upload guarantee check error:", error);
      setGuaranteeChecksError(
        error.message || "آپلود چک ضمانت با خطا مواجه شد."
      );
    } finally {
      setGuaranteeCheckUploading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Open customer - fetch all data immediately
  |--------------------------------------------------------------------------
  */

  const openCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setActiveTab("info");
    setInstallmentsError("");
    setPaymentCheckForms([]);
    setGuaranteeCheckNumber("");
    setGuaranteeBankName("");
    setGuaranteeFile(null);
    setCustomerPaymentChecks([]);
    setCustomerGuaranteeChecks([]);
    setEditingCheckId(null);

    // Fetch all data in parallel
    await Promise.all([
      fetchCustomerFinancialProfile(customer.id),
      fetchCustomerDocuments(customer.id),
      // Fetch payment checks immediately
      (async () => {
        const saleId = customer.saleId || customer?.sale?.id;
        if (saleId) {
          await fetchPaymentChecks(saleId);
        }
      })(),
      // Fetch guarantee checks immediately
      (async () => {
        await fetchGuaranteeChecks(customer.id);
      })(),
    ]);

    // After all data is loaded, update the customer in the list
    // The individual fetch functions already update the selectedCustomer state
    // We just need to ensure the overall status is updated
  };

  /*
  |--------------------------------------------------------------------------
  | Tab change
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!selectedCustomer) {
      return;
    }

    if (activeTab === "schedule") {
      // Check if customer is approved
      if (!isCustomerApproved(selectedCustomer)) {
        setInstallmentsError(
          "تا زمانی که دفتر مرکزی مشتری را تأیید نکند، مشاهده و مدیریت اقساط امکان‌پذیر نیست."
        );
        return;
      }

      // Check payment checks exist
      if (!hasPaymentChecks(selectedCustomer)) {
        setInstallmentsError("ابتدا باید چک‌های پرداختی بارگذاری شوند.");
        return;
      }

      // Check guarantee checks exist and are approved
      if (!hasGuaranteeChecks(selectedCustomer)) {
        setInstallmentsError("ابتدا باید چک ضمانت بارگذاری شود.");
        return;
      }

      if (!isGuaranteeCheckApproved(selectedCustomer)) {
        setInstallmentsError(
          "چک ضمانت در انتظار تأیید دفتر مرکزی است. پس از تأیید، جدول اقساط فعال خواهد شد."
        );
        return;
      }

      // All checks passed
      setInstallmentsError("");
      fetchCustomerInstallments(selectedCustomer.id);
    }

    if (activeTab === "documents") {
      fetchCustomerDocuments(selectedCustomer.id);
    }

    if (activeTab === "customer_checks") {
      if (!selectedCustomer.saleId && !selectedCustomer?.sale?.id) {
        fetchCustomerFinancialProfile(selectedCustomer.id).then(() => {});
      }

      const installmentsList = selectedCustomer.installments || [];
      if (installmentsList.length === 0) {
        fetchCustomerInstallments(selectedCustomer.id).then(() => {});
      } else {
        const saleId = selectedCustomer.saleId || selectedCustomer?.sale?.id;
        if (saleId && customerPaymentChecks.length === 0) {
          fetchPaymentChecks(saleId);
        }
        if (paymentCheckForms.length === 0) {
          syncPaymentCheckForms(installmentsList, customerPaymentChecks);
        }
      }
    }

    if (activeTab === "guarantee_checks") {
      fetchGuaranteeChecks(selectedCustomer.id);
    }
  }, [activeTab, selectedCustomer?.id]);

  // Reset forms when customer changes
  useEffect(() => {
    if (!selectedCustomer) {
      setPaymentCheckForms([]);
      setGuaranteeCheckNumber("");
      setGuaranteeBankName("");
      setGuaranteeFile(null);
      setCustomerPaymentChecks([]);
      setCustomerGuaranteeChecks([]);
      setEditingCheckId(null);
    }
  }, [selectedCustomer?.id]);

  /*
  |--------------------------------------------------------------------------
  | Search / Filter
  |--------------------------------------------------------------------------
  */

  const availablePlans = useMemo(() => {
    const plans = new Set();
    customers.forEach((customer) => {
      if (customer.salePlan?.name) {
        plans.add(customer.salePlan.name);
      } else if (customer.planType && customer.planType !== "-") {
        plans.add(customer.planType);
      }
    });
    return Array.from(plans).sort();
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const search = searchTerm.toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        customer.name?.toLowerCase().includes(search) ||
        customer.nationalId?.includes(search) ||
        customer.phone?.includes(search) ||
        customer.productName?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" || customer.status === statusFilter;

      let matchesPlan = true;
      if (planFilter !== "all") {
        const customerPlan =
          customer.salePlan?.name || customer.planType || "-";
        matchesPlan = customerPlan === planFilter;
      }

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [customers, searchTerm, statusFilter, planFilter]);

  /*
  |--------------------------------------------------------------------------
  | پرداخت قسط
  |--------------------------------------------------------------------------
  */

  const handlePayInstallment = async (installmentId) => {
    if (!selectedCustomer) {
      return;
    }

    if (!areChecksCompleted(selectedCustomer)) {
      setInstallmentsError(
        "تا زمانی که هر دو مرحله چک تکمیل نشود، ثبت پرداخت قسط امکان‌پذیر نیست."
      );
      return;
    }

    // باز کردن Modal انتخاب روش پرداخت
    setSelectedInstallmentId(installmentId);
    setSelectedPaymentMethod("");
    setPaymentTransactionId("");
    setPaymentDescription("");
    setInstallmentsError("");
    setPaymentModalOpen(true);
  };

  const submitInstallmentPayment = async () => {
    if (!selectedInstallmentId) {
      return;
    }

    if (!selectedPaymentMethod) {
      setInstallmentsError("لطفاً روش پرداخت را انتخاب کنید.");
      return;
    }

    try {
      setInstallmentsLoading(true);
      setInstallmentsError("");

      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/sales/installments/${selectedInstallmentId}/pay/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },
          body: JSON.stringify({
            payment_method: selectedPaymentMethod,
            transaction_id: paymentTransactionId.trim(),
            description: paymentDescription.trim(),
          }),
        }
      );

      const data = await parseResponse(response);

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || data.message || "خطا در ثبت پرداخت قسط."
        );
      }

      const paidAt =
        data?.installment?.paid_at || data?.paid_at || new Date().toISOString();

      setSelectedCustomer((previousCustomer) => {
        if (!previousCustomer) {
          return previousCustomer;
        }

        const updatedInstallments = previousCustomer.installments.map(
          (installment) => {
            if (installment.id === selectedInstallmentId) {
              return {
                ...installment,
                isPaid: true,
                paidAmount: installment.amount,
                paidAt,
              };
            }

            return installment;
          }
        );

        return {
          ...previousCustomer,
          installments: updatedInstallments,
        };
      });

      setPaymentModalOpen(false);
      setSelectedInstallmentId(null);
      setSelectedPaymentMethod("");
      setPaymentTransactionId("");
      setPaymentDescription("");
    } catch (error) {
      console.error("Installment payment error:", error);

      setInstallmentsError(error?.message || "خطا در ثبت پرداخت قسط.");
    } finally {
      setInstallmentsLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | وضعیت اقساط
  |--------------------------------------------------------------------------
  */

  const getInstallmentStatusText = (status) => {
    switch (status) {
      case "active":
        return "فعال";
      case "settled":
        return "تسویه شده کامل";
      case "none":
      default:
        return "بدون قرارداد اقساطی";
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div dir="rtl" className="space-y-6">
      {/* =========================================================
          HEADER
      ========================================================= */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
            مدیریت مشتریان و پرونده‌های اقساطی
          </h2>

          <p className={`text-xs ${textTertiary}`}>
            مشاهده وضعیت مشتریان و مدیریت پرونده‌های اقساطی شعبه
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-blue-600 font-bold">
          <span>تعداد کل مشتریان:</span>

          <span
            className={`${bgBadge} px-2.5 py-1 rounded-lg font-bold font-english ${textPrimary}`}
          >
            {customers.length} نفر
          </span>
        </div>
      </div>

      {/* =========================================================
          SEARCH / FILTER
      ========================================================= */}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6 relative flex items-center">
          <input
            type="text"
            placeholder="جستجو بر اساس نام، کدملی، شماره موبایل..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className={`w-full bg-black/5 border ${borderClass} rounded-2xl py-3.5 pr-11 pl-4 text-sm ${textPrimary} placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-indigo-500/20 transition-all text-right`}
          />

          <Search
            size={18}
            className="absolute right-4 text-slate-400 pointer-events-none"
          />
        </div>

        <div className="md:col-span-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          <span
            className={`text-xs ${textTertiary} whitespace-nowrap ml-1 flex items-center gap-1`}
          >
            <Filter size={14} />
            وضعیت:
          </span>

          {[
            { id: "all", label: "همه" },
            { id: "APPROVED", label: "تأیید شده" },
            { id: "PENDING", label: "در انتظار تأیید" },
            { id: "REJECTED", label: "رد شده" },
            { id: "SUSPENDED", label: "معلق" },
          ].map((button) => (
            <button
              key={button.id}
              onClick={() => setStatusFilter(button.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === button.id
                  ? "bg-[#0D6FFF] text-white shadow-md"
                  : `${bgBadge} border ${borderClass} hover:bg-indigo-500/15 ${textSecondary}`
              }`}
            >
              {button.label}
            </button>
          ))}
        </div>
      </div>

      {/* =========================================================
          PLAN FILTER
      ========================================================= */}

      {availablePlans.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <span
            className={`text-xs ${textTertiary} whitespace-nowrap ml-1 flex items-center gap-1`}
          >
            <CreditCard size={14} />
            طرح:
          </span>

          <button
            onClick={() => setPlanFilter("all")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              planFilter === "all"
                ? "bg-[#0D6FFF] text-white shadow-md"
                : `${bgBadge} border ${borderClass} hover:bg-indigo-500/15 ${textSecondary}`
            }`}
          >
            همه طرح‌ها
          </button>

          {availablePlans.map((plan) => (
            <button
              key={plan}
              onClick={() => setPlanFilter(plan)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                planFilter === plan
                  ? "bg-[#0D6FFF] text-white shadow-md"
                  : `${bgBadge} border ${borderClass} hover:bg-indigo-500/15 ${textSecondary}`
              }`}
            >
              {plan}
            </button>
          ))}
        </div>
      )}

      {/* =========================================================
          LOADING
      ========================================================= */}

      {loading && (
        <div className={`py-12 text-center ${textTertiary} text-sm`}>
          در حال دریافت لیست مشتریان...
        </div>
      )}

      {/* =========================================================
          ERROR
      ========================================================= */}

      {!loading && error && (
        <div className="py-12 text-center text-rose-500 text-sm">{error}</div>
      )}

      {/* =========================================================
          CUSTOMER LIST
      ========================================================= */}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => {
              const statusInfo = getStatusInfo(customer.status);

              const overallStatus = getOverallCustomerStatus(customer);

              const StatusIcon = statusInfo.icon;

              const OverallIcon = overallStatus.icon;

              const progressPercent =
                customer.months > 0
                  ? Math.round(
                      (customer.paidInstallments / customer.months) * 100
                    )
                  : 0;

              const processStep = getCustomerProcessStep(customer);

              return (
                <LiquidGlass
                  key={customer.id}
                  glassStyle={glassStyle}
                  className="p-5 flex flex-col justify-between bg-[#F7F7F7]! shadow-none! hover:scale-[1.02] active:scale-[0.99] transition-all cursor-pointer"
                  onClick={() => openCustomer(customer)}
                >
                  <div className="space-y-4">
                    {/* Header */}

                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs ${textTertiary} font-english`}>
                        #{customer.nationalId}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.className}`}
                      >
                        <StatusIcon size={10} />

                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Customer */}

                    <div>
                      <h3 className={`text-lg font-bold ${textPrimary} mb-1`}>
                        {customer.name}
                      </h3>

                      <p className="text-xs text-[#0D6FFF] font-semibold font-english flex items-center gap-1">
                        <Phone size={11} />

                        {customer.phone}
                      </p>
                    </div>

                    {/* =====================================================
                            وضعیت کلی پرونده
                        ===================================================== */}

                    <div
                      className={`p-3.5 rounded-xl border ${overallStatus.className}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <OverallIcon size={17} className="mt-0.5 shrink-0" />

                        <div className="min-w-0">
                          <div className="font-bold text-xs leading-relaxed">
                            {overallStatus.label}
                          </div>

                          <div className="text-[10px] mt-1 leading-relaxed opacity-80">
                            {overallStatus.description}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* =====================================================
                            اطلاعات اصلی
                        ===================================================== */}

                    <div
                      className={`p-3 rounded-xl ${bgCard} border ${borderClass} space-y-2 text-xs`}
                    >
                      <div className="flex justify-between">
                        <span className={textSecondary}>وضعیت تأیید:</span>

                        <span
                          className={`font-bold ${
                            customer.status === "APPROVED"
                              ? "text-emerald-600"
                              : customer.status === "REJECTED"
                              ? "text-red-600"
                              : "text-amber-600"
                          }`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className={textSecondary}>امتیاز اعتباری:</span>

                        <span
                          className={`${textPrimary} font-semibold font-english`}
                        >
                          {customer.creditScore}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className={textSecondary}>چک پرداختی:</span>

                        <span
                          className={
                            hasPaymentChecks(customer)
                              ? "text-emerald-600 font-semibold"
                              : "text-amber-600 font-semibold"
                          }
                        >
                          {hasPaymentChecks(customer) ? "ثبت شده" : "ثبت نشده"}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className={textSecondary}>چک ضمانت:</span>

                        <span
                          className={
                            hasGuaranteeChecks(customer)
                              ? "text-emerald-600 font-semibold"
                              : "text-amber-600 font-semibold"
                          }
                        >
                          {hasGuaranteeChecks(customer)
                            ? "ثبت شده"
                            : "ثبت نشده"}
                        </span>
                      </div>
                    </div>

                    {/* =====================================================
                            مرحله فعال‌سازی
                        ===================================================== */}

                    {isCustomerApproved(customer) && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-[11px]">
                          <span className={textSecondary}>
                            مرحله فعلی پرونده:
                          </span>

                          <span className={`${textPrimary} font-bold`}>
                            {processStep === "payment_checks" &&
                              "بارگذاری چک‌های پرداختی"}

                            {processStep === "guarantee_checks" &&
                              "بارگذاری چک ضمانت"}

                            {processStep === "guarantee_checks_pending" &&
                              "چک ضمانت در انتظار تأیید"}

                            {processStep === "installments" && "اقساط فعال"}
                          </span>
                        </div>

                        <div className="flex gap-1.5">
                          <div
                            className={`h-1.5 flex-1 rounded-full ${
                              hasPaymentChecks(customer)
                                ? "bg-emerald-500"
                                : "bg-slate-200"
                            }`}
                          />

                          <div
                            className={`h-1.5 flex-1 rounded-full ${
                              hasGuaranteeChecks(customer)
                                ? "bg-emerald-500"
                                : "bg-slate-200"
                            }`}
                          />

                          <div
                            className={`h-1.5 flex-1 rounded-full ${
                              areChecksCompleted(customer)
                                ? "bg-emerald-500"
                                : "bg-slate-200"
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* =====================================================
                            Progress
                        ===================================================== */}

                    {areChecksCompleted(customer) && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className={textSecondary}>پرداخت اقساط:</span>

                          <span
                            className={`${textPrimary} font-bold font-english`}
                          >
                            {customer.months > 0
                              ? `${customer.paidInstallments} از ${customer.months} ماه (${progressPercent}%)`
                              : "هنوز قرارداد اقساطی ثبت نشده"}
                          </span>
                        </div>

                        <div
                          className={`w-full h-1.5 ${
                            isLight ? "bg-slate-900/10" : "bg-white/10"
                          } rounded-full overflow-hidden`}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500 bg-emerald-500"
                            style={{
                              width: `${progressPercent}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}

                  <div className="mt-5 pt-3 border-t border-indigo-500/10 flex justify-between items-center text-xs text-indigo-500 font-bold">
                    <span>مشاهده پرونده کامل مشتری</span>

                    <span>←</span>
                  </div>
                </LiquidGlass>
              );
            })
          ) : (
            <div
              className={`col-span-full py-12 text-center ${textTertiary} text-sm`}
            >
              هیچ مشتری با این مشخصات پیدا نشد.
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          CUSTOMER MODAL
      ========================================================= */}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
          <div
            style={{
              backdropFilter: "blur(40px) saturate(185%)",

              WebkitBackdropFilter: "blur(40px) saturate(185%)",

              border: "1px solid rgba(255, 255, 255, 0.16)",

              boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
            }}
            className="relative w-full max-w-4xl max-h-[88vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
          >
            {/* =======================================================
                Header
            ======================================================= */}

            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                  <User size={22} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedCustomer.name}
                  </h3>

                  <p className="text-xs text-slate-500">
                    پرونده مشتری #{selectedCustomer.id}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* =======================================================
                Tabs
            ======================================================= */}

            <div className="px-6 pb-4 bg-[#F7F7F7]! border-b border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar">
              {[
                {
                  id: "info",
                  label: "مشخصات شناسنامه‌ای و شغلی",
                },

                {
                  id: "schedule",
                  label: "جدول و وضعیت اقساط ماهانه",
                },

                {
                  id: "documents",
                  label: "مدارک و ضمانت‌های بارگذاری شده",
                },

                {
                  id: "customer_checks",
                  label: "عکس چک‌های پرداختی",
                },

                {
                  id: "guarantee_checks",
                  label: "بارگذاری عکس چک ضمانت",
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? "border-[#0088FF] text-[#0088FF]"
                      : "border-slate-300 text-slate-600 hover:text-slate-400"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
              {/* =========================================================
                  INFO
              ========================================================= */}

              {activeTab === "info" && (
                <div className="space-y-6">
                  {/* Overall status */}

                  <div
                    className={`p-4 rounded-2xl border ${
                      getOverallCustomerStatus(selectedCustomer).className
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {(() => {
                        const OverallIcon =
                          getOverallCustomerStatus(selectedCustomer).icon;

                        return <OverallIcon size={22} />;
                      })()}

                      <div className="flex-1">
                        <h4 className="font-bold">
                          {getOverallCustomerStatus(selectedCustomer).label}
                        </h4>

                        <p className="text-xs mt-1 leading-relaxed">
                          {
                            getOverallCustomerStatus(selectedCustomer)
                              .description
                          }
                        </p>

                        {isCustomerApproved(selectedCustomer) &&
                          !areChecksCompleted(selectedCustomer) && (
                            <div className="flex flex-wrap gap-2 mt-4">
                              {!hasPaymentChecks(selectedCustomer) && (
                                <button
                                  onClick={() =>
                                    setActiveTab("customer_checks")
                                  }
                                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D6FFF] text-white text-xs font-bold cursor-pointer hover:bg-blue-600 transition-all"
                                >
                                  <Upload size={15} />
                                  بارگذاری چک‌های پرداختی
                                </button>
                              )}

                              {hasPaymentChecks(selectedCustomer) &&
                                !hasGuaranteeChecks(selectedCustomer) && (
                                  <button
                                    onClick={() =>
                                      setActiveTab("guarantee_checks")
                                    }
                                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer hover:bg-indigo-700 transition-all"
                                  >
                                    <ShieldCheck size={15} />
                                    بارگذاری چک ضمانت
                                  </button>
                                )}

                              {hasGuaranteeChecks(selectedCustomer) &&
                                !isGuaranteeCheckApproved(selectedCustomer) && (
                                  <div className="text-xs text-amber-600 mt-2">
                                    چک ضمانت در انتظار تأیید دفتر مرکزی است.
                                  </div>
                                )}
                            </div>
                          )}
                      </div>
                    </div>
                  </div>

                  {/* =====================================================
                      Identity
                  ===================================================== */}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                        <FileText size={16} className="text-indigo-600" />
                        اطلاعات هویتی و شناسنامه‌ای
                      </h4>

                      <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-white/5 space-y-3.5 text-xs sm:text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">نام:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedCustomer.name}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">نام پدر:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedCustomer.fatherName || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">کد ملی:</span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedCustomer.nationalId}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">شماره موبایل:</span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedCustomer.phone}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">کد پستی:</span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedCustomer.postalCode || "-"}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-black/20 flex flex-col gap-1.5">
                          <span className="text-slate-600">نشانی:</span>

                          <span className="text-slate-900 text-xs leading-relaxed">
                            {selectedCustomer.address}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ===================================================
                        Work
                    =================================================== */}

                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                        <Briefcase size={16} className="text-indigo-600" />
                        مشخصات شغلی
                      </h4>

                      <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-white/5 space-y-3.5 text-xs sm:text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-600">شغل:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedCustomer.occupation}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">محل کار:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedCustomer.workplaceName}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-slate-600">تلفن محل کار:</span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedCustomer.workplacePhone}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-black/20 flex flex-col gap-1.5">
                          <span className="text-slate-600">آدرس محل کار:</span>

                          <span className="text-slate-900 text-xs leading-relaxed">
                            {selectedCustomer.workAddress}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* =====================================================
                      Check action section
                  ===================================================== */}

                  {isCustomerApproved(selectedCustomer) && (
                    <div className="p-5 rounded-2xl bg-[#F7F7F7] border border-slate-200 space-y-4">
                      <div className="flex items-start gap-3">
                        <ShieldCheck
                          size={22}
                          className="text-indigo-600 mt-0.5"
                        />

                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-slate-900">
                            وضعیت تکمیل ضمانت‌های اقساط
                          </h4>

                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            مشخصات و مدارک مشتری تأیید شده‌اند. برای فعال شدن
                            پرونده اقساطی باید چک‌های پرداختی و سپس چک ضمانت ثبت
                            شوند.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div
                          className={`p-3 rounded-xl border ${
                            hasPaymentChecks(selectedCustomer)
                              ? "bg-emerald-500/10 border-emerald-500/20"
                              : "bg-amber-500/10 border-amber-500/20"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">
                              چک‌های پرداختی
                            </span>

                            <span
                              className={
                                hasPaymentChecks(selectedCustomer)
                                  ? "text-emerald-600 text-xs font-bold"
                                  : "text-amber-600 text-xs font-bold"
                              }
                            >
                              {hasPaymentChecks(selectedCustomer)
                                ? "تکمیل شده"
                                : "تکمیل نشده"}
                            </span>
                          </div>
                        </div>

                        <div
                          className={`p-3 rounded-xl border ${
                            hasGuaranteeChecks(selectedCustomer)
                              ? "bg-emerald-500/10 border-emerald-500/20"
                              : "bg-amber-500/10 border-amber-500/20"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">
                              چک ضمانت
                            </span>

                            <span
                              className={
                                hasGuaranteeChecks(selectedCustomer)
                                  ? "text-emerald-600 text-xs font-bold"
                                  : "text-amber-600 text-xs font-bold"
                              }
                            >
                              {hasGuaranteeChecks(selectedCustomer)
                                ? "ثبت شده"
                                : "ثبت نشده"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {!areChecksCompleted(selectedCustomer) && (
                        <div className="flex flex-wrap gap-3">
                          {!hasPaymentChecks(selectedCustomer) && (
                            <button
                              onClick={() => setActiveTab("customer_checks")}
                              className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D6FFF] text-white rounded-2xl text-xs font-bold cursor-pointer hover:bg-blue-600 transition-all"
                            >
                              <Upload size={16} />
                              بارگذاری چک‌های پرداختی
                            </button>
                          )}

                          {hasPaymentChecks(selectedCustomer) &&
                            !hasGuaranteeChecks(selectedCustomer) && (
                              <button
                                onClick={() => setActiveTab("guarantee_checks")}
                                className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-2xl text-xs font-bold cursor-pointer hover:bg-indigo-700 transition-all"
                              >
                                <ShieldCheck size={16} />
                                بارگذاری چک ضمانت
                              </button>
                            )}

                          {hasGuaranteeChecks(selectedCustomer) &&
                            !isGuaranteeCheckApproved(selectedCustomer) && (
                              <div className="text-xs text-amber-600 w-full">
                                ⏳ چک ضمانت در انتظار تأیید دفتر مرکزی است.
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* =====================================================
                      Contract
                  ===================================================== */}

                  {isCustomerApproved(selectedCustomer) && (
                    <div className="space-y-4 pt-2">
                      <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                        <CreditCard size={16} className="text-indigo-600" />
                        خلاصه قرارداد اقساطی
                      </h4>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                          ["ارزش کل فاکتور", selectedCustomer.totalAmount],
                          ["پیش‌پرداخت", selectedCustomer.downPayment],
                          ["کارمزد", `${selectedCustomer.interestRate}%`],
                          ["قسط ماهانه", selectedCustomer.monthlyPayment],
                          [
                            "طرح",
                            selectedCustomer.salePlan?.name ||
                              selectedCustomer.salePlan?.code ||
                              "-",
                          ],
                        ].map(([label, value]) => (
                          <div
                            key={label}
                            className="p-3.5 rounded-2xl bg-[#F7F7F7]! border border-white/5 text-center"
                          >
                            <span className="text-[10px] text-slate-600 block mb-1">
                              {label}
                            </span>

                            <span className="text-sm sm:text-base font-bold font-english text-blue-700">
                              {typeof value === "number"
                                ? value.toLocaleString()
                                : value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================
                  INSTALLMENTS
              ========================================================= */}

              {activeTab === "schedule" && (
                <div className="space-y-4">
                  {!isCustomerApproved(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700">
                      <Lock size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        دسترسی به اقساط فعال نیست
                      </h3>

                      <p className="text-sm leading-relaxed">
                        ابتدا باید مشتری توسط دفتر مرکزی تأیید شود.
                      </p>
                    </div>
                  ) : !hasPaymentChecks(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-blue-700">
                      <ShieldCheck size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        تکمیل مدارک چک الزامی است
                      </h3>

                      <p className="text-sm leading-relaxed max-w-lg mx-auto">
                        مشخصات و مدارک مشتری تأیید شده‌اند، اما برای فعال شدن
                        جدول اقساط ابتدا باید چک‌های پرداختی و سپس چک ضمانت
                        بارگذاری شوند.
                      </p>

                      <div className="flex flex-col sm:flex-row justify-center gap-3 mt-5">
                        <button
                          onClick={() => setActiveTab("customer_checks")}
                          className="px-5 py-3 rounded-2xl bg-[#0D6FFF] text-white font-bold text-xs cursor-pointer"
                        >
                          بارگذاری چک‌های پرداختی
                        </button>

                        {hasPaymentChecks(selectedCustomer) && (
                          <button
                            onClick={() => setActiveTab("guarantee_checks")}
                            className="px-5 py-3 rounded-2xl bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                          >
                            بارگذاری چک ضمانت
                          </button>
                        )}
                      </div>
                    </div>
                  ) : !hasGuaranteeChecks(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-blue-700">
                      <ShieldCheck size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        چک ضمانت بارگذاری نشده است
                      </h3>

                      <p className="text-sm leading-relaxed max-w-lg mx-auto">
                        چک‌های پرداختی ثبت شده‌اند، اما برای فعال شدن جدول اقساط
                        باید چک ضمانت نیز بارگذاری شود.
                      </p>

                      <button
                        onClick={() => setActiveTab("guarantee_checks")}
                        className="mt-5 px-5 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-xs cursor-pointer"
                      >
                        بارگذاری چک ضمانت
                      </button>
                    </div>
                  ) : !isGuaranteeCheckApproved(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700">
                      <Clock size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        چک ضمانت در انتظار تأیید دفتر مرکزی
                      </h3>

                      <p className="text-sm leading-relaxed max-w-lg mx-auto">
                        چک ضمانت بارگذاری شده است، اما هنوز توسط دفتر مرکزی
                        تأیید نشده است. پس از تأیید، جدول اقساط فعال خواهد شد.
                      </p>
                    </div>
                  ) : installmentsLoading ? (
                    <div className="py-12 text-center text-slate-500 text-sm">
                      در حال دریافت جدول اقساط...
                    </div>
                  ) : (
                    <>
                      {installmentsError && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-sm">
                          {installmentsError}
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-xs text-blue-700">
                        <span>
                          وضعیت قرارداد:{" "}
                          <strong>
                            {getInstallmentStatusText(
                              selectedCustomer.installmentStatus
                            )}
                          </strong>
                        </span>

                        <span>
                          اقساط وصول شده:{" "}
                          <strong className="font-english">
                            {selectedCustomer.paidInstallments} از{" "}
                            {selectedCustomer.months}
                          </strong>
                        </span>
                      </div>

                      {selectedCustomer.installments.length === 0 ? (
                        <div className="py-12 text-center text-slate-500 text-sm">
                          برای این مشتری هنوز قرارداد اقساطی ثبت نشده است.
                        </div>
                      ) : (
                        <div className="bg-[#F7F7F7] border border-white/10 rounded-2xl overflow-auto">
                          <table className="w-full text-right text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-[#E7E7E7] border-b border-white/10">
                                <th className="p-3.5 text-slate-500">
                                  شماره قسط
                                </th>

                                <th className="p-3.5 text-slate-500">
                                  تاریخ سررسید
                                </th>

                                <th className="p-3.5 text-slate-500">مبلغ</th>

                                <th className="p-3.5 text-slate-500">وضعیت</th>

                                <th className="p-3.5 text-slate-500 text-left">
                                  عملیات
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-white/5">
                              {selectedCustomer.installments.map(
                                (installment, index) => (
                                  <tr
                                    key={
                                      installment.id || `installment-${index}`
                                    }
                                    className="hover:bg-black/5 transition-colors"
                                  >
                                    <td className="p-3.5 text-slate-600 font-bold font-english">
                                      قسط {installment.monthNumber}
                                    </td>

                                    <td className="p-3.5 font-english text-slate-600">
                                      {installment.dueDate}
                                    </td>

                                    <td className="p-3.5 text-slate-600 font-bold font-english">
                                      {Number(
                                        installment.amount
                                      ).toLocaleString()}
                                    </td>

                                    <td className="p-3.5">
                                      {installment.isPaid ? (
                                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-full text-xs">
                                          <CheckCircle size={12} />
                                          وصول شده
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-500/10 px-2.5 py-0.5 rounded-full text-xs">
                                          <Clock size={12} />
                                          در انتظار پرداخت
                                        </span>
                                      )}
                                    </td>

                                    <td className="p-3.5 text-left">
                                      {!installment.isPaid ? (
                                        <button
                                          onClick={() =>
                                            handlePayInstallment(installment.id)
                                          }
                                          className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs px-3 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                                        >
                                          ثبت پرداخت قسط
                                        </button>
                                      ) : (
                                        <span className="text-slate-600 text-xs">
                                          کامل شده
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                )
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {paymentModalOpen && (
                <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                  <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">
                          ثبت پرداخت قسط
                        </h3>

                        <p className="text-xs text-slate-500 mt-1">
                          روش پرداخت را انتخاب کنید
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (installmentsLoading) return;

                          setPaymentModalOpen(false);
                          setSelectedInstallmentId(null);
                          setSelectedPaymentMethod("");
                          setPaymentTransactionId("");
                          setPaymentDescription("");
                          setInstallmentsError("");
                        }}
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
                      >
                        ×
                      </button>
                    </div>

                    {/* Payment Methods */}
                    <div className="space-y-3">
                      {/* Cash */}
                      <button
                        type="button"
                        onClick={() => setSelectedPaymentMethod("CASH")}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-all text-right ${
                          selectedPaymentMethod === "CASH"
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-2xl">💵</div>

                        <div>
                          <div className="font-semibold text-slate-800">
                            نقدی
                          </div>

                          <div className="text-xs text-slate-500">
                            پرداخت نقدی در فروشگاه
                          </div>
                        </div>
                      </button>

                      {/* Card */}
                      <button
                        type="button"
                        onClick={() => setSelectedPaymentMethod("CARD")}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-all text-right ${
                          selectedPaymentMethod === "CARD"
                            ? "border-blue-500 bg-blue-500/10"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-2xl">💳</div>

                        <div>
                          <div className="font-semibold text-slate-800">
                            کارت
                          </div>

                          <div className="text-xs text-slate-500">
                            پرداخت با کارت بانکی
                          </div>
                        </div>
                      </button>

                      {/* Online */}
                      <button
                        type="button"
                        onClick={() => setSelectedPaymentMethod("ONLINE")}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-all text-right ${
                          selectedPaymentMethod === "ONLINE"
                            ? "border-purple-500 bg-purple-500/10"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-2xl">🌐</div>

                        <div>
                          <div className="font-semibold text-slate-800">
                            آنلاین
                          </div>

                          <div className="text-xs text-slate-500">
                            پرداخت اینترنتی
                          </div>
                        </div>
                      </button>

                      {/* Bank Transfer */}
                      <button
                        type="button"
                        onClick={() => setSelectedPaymentMethod("TRANSFER")}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-all text-right ${
                          selectedPaymentMethod === "TRANSFER"
                            ? "border-orange-500 bg-orange-500/10"
                            : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-2xl">🏦</div>

                        <div>
                          <div className="font-semibold text-slate-800">
                            انتقال بانکی
                          </div>

                          <div className="text-xs text-slate-500">
                            واریز یا انتقال به حساب
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Transaction ID */}
                    <div className="mt-5">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        شماره پیگیری
                        <span className="text-xs text-slate-400 mr-1">
                          (اختیاری)
                        </span>
                      </label>

                      <input
                        type="text"
                        value={paymentTransactionId}
                        onChange={(e) =>
                          setPaymentTransactionId(e.target.value)
                        }
                        placeholder="شماره پیگیری تراکنش"
                        className="w-full rounded-2xl border text-black border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                      />
                    </div>

                    {/* Description */}
                    <div className="mt-4">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        توضیحات
                        <span className="text-xs text-slate-400 mr-1">
                          (اختیاری)
                        </span>
                      </label>

                      <textarea
                        value={paymentDescription}
                        onChange={(e) => setPaymentDescription(e.target.value)}
                        placeholder="توضیحات پرداخت..."
                        rows={3}
                        className="w-full rounded-2xl border text-black border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                      />
                    </div>

                    {/* Error */}
                    {installmentsError && (
                      <div className="mt-4 rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-600">
                        {installmentsError}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 mt-6">
                      <button
                        type="button"
                        disabled={installmentsLoading}
                        onClick={() => {
                          setPaymentModalOpen(false);
                          setSelectedInstallmentId(null);
                          setSelectedPaymentMethod("");
                          setPaymentTransactionId("");
                          setPaymentDescription("");
                          setInstallmentsError("");
                        }}
                        className="flex-1 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 transition disabled:opacity-50"
                      >
                        انصراف
                      </button>

                      <button
                        type="button"
                        disabled={installmentsLoading || !selectedPaymentMethod}
                        onClick={submitInstallmentPayment}
                        className="flex-1 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {installmentsLoading ? "در حال ثبت..." : "ثبت پرداخت"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================
                  DOCUMENTS
              ========================================================= */}

              {activeTab === "documents" && (
                <div className="space-y-6">
                  {documentsLoading ? (
                    <div className="py-12 text-center text-slate-500 text-sm">
                      در حال دریافت مدارک مشتری...
                    </div>
                  ) : (
                    <>
                      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-xs text-blue-700">
                        مدارک ثبت‌شده مشتری
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Array.isArray(selectedCustomer.documents) &&
                        selectedCustomer.documents.length > 0 ? (
                          selectedCustomer.documents.map((document) => {
                            const documentUrl = document.fileUrl;

                            return (
                              <div
                                key={document.id}
                                className="rounded-2xl border border-slate-200 bg-[#F7F7F7] p-4"
                              >
                                <h4 className="text-sm font-bold text-slate-800 mb-3">
                                  {document.documentTypeDisplay}
                                </h4>

                                {documentUrl ? (
                                  <button
                                    onClick={() =>
                                      setLightboxImage(documentUrl)
                                    }
                                    className="w-full h-48 rounded-xl overflow-hidden border border-slate-200 cursor-zoom-in"
                                  >
                                    <img
                                      src={documentUrl}
                                      alt={document.documentTypeDisplay}
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                ) : (
                                  <div className="h-48 rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-500">
                                    این مدرک بارگذاری نشده است.
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <div className="col-span-full py-12 text-center text-slate-500 text-sm">
                            هیچ مدرکی برای این مشتری بارگذاری نشده است.
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* =========================================================
                  CUSTOMER PAYMENT CHECKS
              ========================================================= */}

              {activeTab === "customer_checks" && (
                <div className="space-y-6">
                  {!isCustomerApproved(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700">
                      <Lock size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        ابتدا تأیید مشتری
                      </h3>

                      <p className="text-sm">
                        بارگذاری چک‌های پرداختی فقط بعد از تأیید دفتر مرکزی
                        امکان‌پذیر است.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="p-5 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-blue-700">
                        <div className="flex items-start gap-3">
                          <CreditCard size={22} className="mt-0.5" />

                          <div>
                            <h3 className="font-bold mb-1">
                              چک‌های پرداختی مشتری
                            </h3>

                            <p className="text-xs leading-relaxed">
                              برای هر چک، قسط مربوطه را انتخاب کرده و اطلاعات
                              بانکی و تصویر چک را وارد کنید.
                            </p>
                          </div>
                        </div>
                      </div>

                      {customerChecksError && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-sm">
                          {customerChecksError}
                        </div>
                      )}

                      {customerChecksLoading ? (
                        <div className="py-12 text-center text-slate-500 text-sm">
                          در حال دریافت چک‌های پرداختی...
                        </div>
                      ) : (
                        <>
                          {/* Display existing checks from new API */}
                          {customerPaymentChecks.length > 0 && (
                            <div className="space-y-4">
                              <h4
                                className={`text-sm font-bold ${textPrimary}`}
                              >
                                چک‌های ثبت شده
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {customerPaymentChecks.map((check) => {
                                  const fileUrl = getFileUrl(check);
                                  const statusInfo = getCheckStatusInfo(
                                    check.status
                                  );
                                  const StatusIcon = statusInfo.icon;

                                  return (
                                    <div
                                      key={check.id}
                                      className="rounded-2xl border border-slate-200 bg-[#F7F7F7] p-4 relative"
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-slate-500">
                                          قسط {check.installment_id || "-"}
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusInfo.className}`}
                                        >
                                          <StatusIcon size={10} />
                                          {statusInfo.label}
                                        </span>
                                      </div>

                                      <button
                                        onClick={() =>
                                          setLightboxImage(fileUrl)
                                        }
                                        className="w-full h-48 rounded-xl overflow-hidden border border-slate-200 cursor-zoom-in bg-slate-100"
                                      >
                                        <img
                                          src={fileUrl}
                                          alt="چک پرداختی"
                                          className="w-full h-full object-cover"
                                        />
                                      </button>

                                      <div className="mt-3 space-y-1.5 text-xs">
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">
                                            بانک:
                                          </span>
                                          <span className="text-slate-900 font-semibold">
                                            {check.bank_name || "-"}
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">
                                            شماره چک:
                                          </span>
                                          <span className="text-slate-900 font-bold font-english">
                                            {check.check_number || "-"}
                                          </span>
                                        </div>
                                        {check.rejection_reason && (
                                          <div className="mt-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-[10px]">
                                            <strong>دلیل رد:</strong>{" "}
                                            {check.rejection_reason}
                                          </div>
                                        )}
                                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200">
                                          <span className="text-[10px] text-slate-400">
                                            {new Date(
                                              check.created_at
                                            ).toLocaleDateString("fa-IR")}
                                          </span>
                                          {check.status === "REJECTED" && (
                                            <button
                                              onClick={() =>
                                                startEditing(check)
                                              }
                                              className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold flex items-center gap-1"
                                            >
                                              <Edit size={14} />
                                              ویرایش
                                            </button>
                                          )}
                                          {(check.status === "PENDING" ||
                                            check.status === "REJECTED") && (
                                            <button
                                              onClick={() =>
                                                deleteCheck(check.id)
                                              }
                                              className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1"
                                            >
                                              <Trash2 size={14} />
                                              حذف
                                            </button>
                                          )}
                                        </div>
                                      </div>

                                      {/* Edit form inline for rejected checks */}
                                      {editingCheckId === check.id && (
                                        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                                          <h5 className="text-sm font-bold text-slate-800">
                                            ویرایش چک
                                          </h5>
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <input
                                              type="text"
                                              value={editBankName}
                                              onChange={(e) =>
                                                setEditBankName(e.target.value)
                                              }
                                              placeholder="نام بانک"
                                              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 text-right"
                                            />
                                            <input
                                              type="text"
                                              value={editCheckNumber}
                                              onChange={(e) =>
                                                setEditCheckNumber(
                                                  e.target.value
                                                )
                                              }
                                              placeholder="شماره چک"
                                              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 text-right font-english"
                                            />
                                          </div>
                                          <div>
                                            <label className="w-full h-28 rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-500 flex flex-col items-center justify-center text-slate-500 hover:text-indigo-500 cursor-pointer transition-colors bg-white">
                                              {editFile ? (
                                                <>
                                                  {editFile.type.startsWith(
                                                    "image/"
                                                  ) ? (
                                                    <img
                                                      src={getFilePreview(
                                                        editFile
                                                      )}
                                                      alt="پیش‌نمایش"
                                                      className="h-20 object-contain"
                                                    />
                                                  ) : (
                                                    <>
                                                      <FileText size={20} />
                                                      <span className="text-xs">
                                                        {editFile.name}
                                                      </span>
                                                    </>
                                                  )}
                                                  <span className="text-[10px] text-emerald-500">
                                                    ✓ فایل انتخاب شد
                                                  </span>
                                                </>
                                              ) : (
                                                <>
                                                  <Upload size={20} />
                                                  <span className="text-xs font-semibold">
                                                    انتخاب تصویر جدید
                                                  </span>
                                                  <span className="text-[9px] text-slate-400">
                                                    JPG, PNG یا PDF - حداکثر ۴MB
                                                  </span>
                                                </>
                                              )}
                                              <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/jpg,application/pdf"
                                                className="hidden"
                                                onChange={handleEditFileSelect}
                                              />
                                            </label>
                                          </div>
                                          <div className="flex gap-2 justify-end">
                                            <button
                                              onClick={cancelEditing}
                                              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-200 hover:bg-slate-300 cursor-pointer"
                                            >
                                              انصراف
                                            </button>
                                            <button
                                              onClick={() =>
                                                updateCheck(check.id)
                                              }
                                              disabled={customerCheckUploading}
                                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                                            >
                                              {customerCheckUploading
                                                ? "در حال..."
                                                : "ذخیره تغییرات"}
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Upload new checks forms */}
                          {paymentCheckForms.length > 0 ? (
                            <div className="space-y-6 mt-6">
                              <h4
                                className={`text-sm font-bold ${textPrimary}`}
                              >
                                بارگذاری چک‌های جدید
                              </h4>

                              {paymentCheckForms.map((form, index) => {
                                if (form.uploaded) return null;

                                const installmentsList =
                                  selectedCustomer?.installments || [];

                                return (
                                  <div
                                    key={form.selectedInstallmentId || index}
                                    className={`p-4 rounded-2xl border ${borderClass} ${bgCard} space-y-3`}
                                  >
                                    <div className="flex items-center justify-between gap-3">
                                      <h5
                                        className={`text-sm font-semibold ${textPrimary}`}
                                      >
                                        ثبت چک
                                      </h5>
                                    </div>

                                    <div className="space-y-2">
                                      <label
                                        className={`text-xs ${textSecondary}`}
                                      >
                                        قسط مربوط به چک
                                      </label>

                                      <div className="flex items-center gap-3 text-xs">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleInstallmentModeToggle(
                                              index,
                                              false
                                            )
                                          }
                                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                                            !form.isManualMode
                                              ? "bg-indigo-500/10 border-indigo-500 text-indigo-600"
                                              : `${borderClass} ${textSecondary} hover:bg-indigo-500/5`
                                          }`}
                                        >
                                          <ListChecks size={14} />
                                          انتخاب از لیست
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleInstallmentModeToggle(
                                              index,
                                              true
                                            )
                                          }
                                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                                            form.isManualMode
                                              ? "bg-indigo-500/10 border-indigo-500 text-indigo-600"
                                              : `${borderClass} ${textSecondary} hover:bg-indigo-500/5`
                                          }`}
                                        >
                                          <Pen size={14} />
                                          وارد کردن شماره
                                        </button>
                                      </div>

                                      {!form.isManualMode ? (
                                        <select
                                          value={
                                            form.selectedInstallmentId || ""
                                          }
                                          onChange={(e) =>
                                            handleInstallmentSelect(
                                              index,
                                              e.target.value
                                            )
                                          }
                                          className={`w-full bg-black/5 border ${borderClass} rounded-xl p-2.5 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                                        >
                                          <option value="">انتخاب قسط</option>
                                          {installmentsList.map((inst) => (
                                            <option
                                              key={inst.id}
                                              value={inst.id}
                                            >
                                              قسط {inst.monthNumber} -{" "}
                                              {new Intl.NumberFormat(
                                                "fa-IR"
                                              ).format(inst.amount)}{" "}
                                              ریال
                                            </option>
                                          ))}
                                        </select>
                                      ) : (
                                        <input
                                          type="number"
                                          min="1"
                                          value={form.manualInstallmentNumber}
                                          onChange={(e) =>
                                            handleManualInstallmentChange(
                                              index,
                                              e.target.value
                                            )
                                          }
                                          placeholder="شماره قسط را وارد کنید..."
                                          className={`w-full bg-black/5 border ${borderClass} rounded-xl p-2.5 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english`}
                                        />
                                      )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                      <div className="space-y-1">
                                        <label
                                          className={`text-xs ${textSecondary}`}
                                        >
                                          نام بانک
                                        </label>
                                        <input
                                          type="text"
                                          value={form.bankName}
                                          onChange={(e) =>
                                            handlePaymentCheckBankChange(
                                              index,
                                              e.target.value
                                            )
                                          }
                                          placeholder="مثال: بانک ملی"
                                          className={`w-full bg-black/5 border ${borderClass} rounded-xl p-2.5 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                                        />
                                      </div>
                                      <div className="space-y-1">
                                        <label
                                          className={`text-xs ${textSecondary}`}
                                        >
                                          شماره چک
                                        </label>
                                        <input
                                          type="text"
                                          value={form.checkNumber}
                                          onChange={(e) =>
                                            handlePaymentCheckNumberChange(
                                              index,
                                              e.target.value
                                            )
                                          }
                                          placeholder="مثال: ۱۲۳۴۵۶۷۸۹"
                                          className={`w-full bg-black/5 border ${borderClass} rounded-xl p-2.5 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english`}
                                        />
                                      </div>
                                    </div>

                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <label
                                          className={`flex-1 h-32 rounded-xl border-2 border-dashed ${borderClass} hover:border-indigo-500 flex flex-col items-center justify-center ${textTertiary} hover:text-indigo-500 cursor-pointer transition-colors space-y-1.5 ${bgCard}`}
                                        >
                                          {form.file ? (
                                            <>
                                              {form.file.type.startsWith(
                                                "image/"
                                              ) ? (
                                                <img
                                                  src={getFilePreview(
                                                    form.file
                                                  )}
                                                  alt="پیش‌نمایش چک"
                                                  className="h-24 object-contain"
                                                />
                                              ) : (
                                                <>
                                                  <FileText size={24} />
                                                  <span className="text-xs">
                                                    {form.file.name}
                                                  </span>
                                                </>
                                              )}
                                              <span className="text-[10px] text-emerald-500">
                                                ✓ فایل انتخاب شد
                                              </span>
                                            </>
                                          ) : (
                                            <>
                                              <Upload size={22} />
                                              <span className="text-xs font-semibold text-center px-2">
                                                کلیک برای انتخاب تصویر چک
                                              </span>
                                              <span className="text-[9px] text-slate-400">
                                                JPG، PNG یا PDF - حداکثر ۴
                                                مگابایت
                                              </span>
                                            </>
                                          )}
                                          <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/jpg,application/pdf"
                                            className="hidden"
                                            onChange={(e) =>
                                              handlePaymentCheckFileSelect(
                                                index,
                                                e
                                              )
                                            }
                                          />
                                        </label>
                                        {form.file && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              removePaymentCheckFile(index)
                                            }
                                            className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                                          >
                                            <X size={16} />
                                          </button>
                                        )}
                                      </div>

                                      {form.file && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            uploadPaymentCheck(index)
                                          }
                                          disabled={customerCheckUploading}
                                          className="w-full bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 text-white font-semibold text-xs py-2.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                                        >
                                          {customerCheckUploading ? (
                                            <>
                                              <RefreshCw
                                                size={14}
                                                className="animate-spin inline mr-1"
                                              />
                                              در حال آپلود...
                                            </>
                                          ) : (
                                            "آپلود این چک"
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {paymentCheckForms.some((f) => !f.uploaded) && (
                                <button
                                  type="button"
                                  onClick={uploadAllPaymentChecks}
                                  disabled={customerCheckUploading}
                                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm py-3 rounded-2xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                                >
                                  {customerCheckUploading ? (
                                    <>
                                      <RefreshCw
                                        size={17}
                                        className="animate-spin"
                                      />
                                      در حال آپلود همه...
                                    </>
                                  ) : (
                                    <>
                                      <Upload size={17} />
                                      بارگذاری همه چک‌ها
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className="py-8 text-center text-slate-500 text-sm">
                              {installmentsLoading
                                ? "در حال دریافت اطلاعات اقساط..."
                                : "اطلاعات اقساط این مشتری در دسترس نیست. ابتدا قرارداد اقساطی ثبت شود."}
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* =========================================================
                  GUARANTEE CHECKS
              ========================================================= */}

              {activeTab === "guarantee_checks" && (
                <div className="space-y-6">
                  {!isCustomerApproved(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700">
                      <Lock size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        ابتدا تأیید مشتری
                      </h3>

                      <p className="text-sm">
                        بارگذاری چک ضمانت فقط بعد از تأیید دفتر مرکزی امکان‌پذیر
                        است.
                      </p>
                    </div>
                  ) : !hasPaymentChecks(selectedCustomer) ? (
                    <div className="p-8 text-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700">
                      <CreditCard size={42} className="mx-auto mb-4" />

                      <h3 className="font-bold text-lg mb-2">
                        ابتدا چک‌های پرداختی را بارگذاری کنید
                      </h3>

                      <p className="text-sm leading-relaxed">
                        ترتیب مراحل رعایت نشده است. ابتدا باید عکس چک‌های
                        پرداختی ثبت شود و سپس چک ضمانت بارگذاری گردد.
                      </p>

                      <button
                        onClick={() => setActiveTab("customer_checks")}
                        className="mt-5 px-5 py-3 bg-[#0D6FFF] text-white rounded-2xl text-xs font-bold cursor-pointer"
                      >
                        رفتن به چک‌های پرداختی
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="p-5 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-blue-700">
                        <div className="flex items-start gap-3">
                          <ShieldCheck size={22} className="mt-0.5" />

                          <div>
                            <h3 className="font-bold mb-1">چک ضمانت مشتری</h3>

                            <p className="text-xs leading-relaxed">
                              پس از ثبت چک‌های پرداختی، عکس چک ضمانت مشتری را در
                              این بخش بارگذاری کنید.
                            </p>
                          </div>
                        </div>
                      </div>

                      {guaranteeChecksError && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-sm">
                          {guaranteeChecksError}
                        </div>
                      )}

                      {guaranteeChecksLoading ? (
                        <div className="py-12 text-center text-slate-500 text-sm">
                          در حال دریافت چک ضمانت...
                        </div>
                      ) : (
                        <>
                          {/* Display existing guarantee checks */}
                          {customerGuaranteeChecks.length > 0 && (
                            <div className="space-y-4">
                              <h4
                                className={`text-sm font-bold ${textPrimary}`}
                              >
                                چک ضمانت بارگذاری شده
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {customerGuaranteeChecks.map((check) => {
                                  const fileUrl = getFileUrl(check.file);
                                  const statusInfo = getCheckStatusInfo(
                                    check.status
                                  );
                                  const StatusIcon = statusInfo.icon;

                                  return (
                                    <div
                                      key={check.id}
                                      className="rounded-2xl border border-slate-200 bg-[#F7F7F7] p-4 relative"
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs text-slate-500">
                                          چک ضمانت
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusInfo.className}`}
                                        >
                                          <StatusIcon size={10} />
                                          {statusInfo.label}
                                        </span>
                                      </div>

                                      <button
                                        onClick={() =>
                                          setLightboxImage(fileUrl)
                                        }
                                        className="w-full h-48 rounded-xl overflow-hidden border border-slate-200 cursor-zoom-in bg-slate-100"
                                      >
                                        <img
                                          src={fileUrl}
                                          alt="چک ضمانت"
                                          className="w-full h-full object-cover"
                                        />
                                      </button>

                                      <div className="mt-3 space-y-1.5 text-xs">
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">
                                            بانک:
                                          </span>
                                          <span className="text-slate-900 font-semibold">
                                            {check.bank_name || "-"}
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">
                                            شماره چک:
                                          </span>
                                          <span className="text-slate-900 font-bold font-english">
                                            {check.check_number || "-"}
                                          </span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">
                                            تاریخ ثبت:
                                          </span>
                                          <span className="text-slate-900 font-english">
                                            {new Date(
                                              check.created_at
                                            ).toLocaleDateString("fa-IR")}
                                          </span>
                                        </div>
                                        {check.rejection_reason && (
                                          <div className="mt-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-[10px]">
                                            <strong>دلیل رد:</strong>{" "}
                                            {check.rejection_reason}
                                          </div>
                                        )}
                                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200">
                                          <span className="text-[10px] text-slate-400">
                                            {check.status === "PENDING" &&
                                              "در انتظار بررسی"}
                                            {check.status === "APPROVED" &&
                                              "تأیید شده"}
                                            {check.status === "REJECTED" &&
                                              "رد شده"}
                                          </span>
                                          {(check.status === "PENDING" ||
                                            check.status === "REJECTED") && (
                                            <button
                                              onClick={() =>
                                                deleteGuaranteeCheck(check.id)
                                              }
                                              className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1"
                                            >
                                              <Trash2 size={14} />
                                              حذف
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Upload new guarantee check form */}
                          {!hasGuaranteeChecks(selectedCustomer) && (
                            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center bg-slate-50 mt-4">
                              <h4
                                className={`text-sm font-bold ${textPrimary} mb-4`}
                              >
                                بارگذاری چک ضمانت جدید
                              </h4>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
                                <div className="space-y-1">
                                  <label className={`text-xs ${textSecondary}`}>
                                    شماره چک
                                  </label>
                                  <input
                                    type="text"
                                    value={guaranteeCheckNumber}
                                    onChange={(e) =>
                                      setGuaranteeCheckNumber(e.target.value)
                                    }
                                    placeholder="شماره چک ضمانت"
                                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-2.5 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right font-english`}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className={`text-xs ${textSecondary}`}>
                                    نام بانک
                                  </label>
                                  <input
                                    type="text"
                                    value={guaranteeBankName}
                                    onChange={(e) =>
                                      setGuaranteeBankName(e.target.value)
                                    }
                                    placeholder="نام بانک"
                                    className={`w-full bg-black/5 border ${borderClass} rounded-xl p-2.5 text-xs ${textPrimary} focus:outline-none focus:border-indigo-500 text-right`}
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2 justify-center mt-3 max-w-md mx-auto">
                                <label
                                  className={`flex-1 h-28 rounded-xl border-2 border-dashed ${borderClass} hover:border-indigo-500 flex flex-col items-center justify-center ${textTertiary} hover:text-indigo-500 cursor-pointer transition-colors space-y-1.5 ${bgCard}`}
                                >
                                  {guaranteeFile ? (
                                    <>
                                      {guaranteeFile.type.startsWith(
                                        "image/"
                                      ) ? (
                                        <img
                                          src={getFilePreview(guaranteeFile)}
                                          alt="پیش‌نمایش چک ضمانت"
                                          className="h-20 object-contain"
                                        />
                                      ) : (
                                        <>
                                          <FileText size={24} />
                                          <span className="text-xs">
                                            {guaranteeFile.name}
                                          </span>
                                        </>
                                      )}
                                      <span className="text-[10px] text-emerald-500">
                                        ✓ فایل انتخاب شد
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <Upload size={22} />
                                      <span className="text-xs font-semibold text-center px-2">
                                        کلیک برای انتخاب تصویر چک
                                      </span>
                                      <span className="text-[9px] text-slate-400">
                                        JPG، PNG یا PDF - حداکثر ۴ مگابایت
                                      </span>
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/jpg,application/pdf"
                                    className="hidden"
                                    onChange={handleGuaranteeFileSelect}
                                  />
                                </label>
                                {guaranteeFile && (
                                  <button
                                    type="button"
                                    onClick={removeGuaranteeFile}
                                    className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                                  >
                                    <X size={16} />
                                  </button>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={uploadGuaranteeCheck}
                                disabled={guaranteeCheckUploading}
                                className="mt-3 bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                              >
                                {guaranteeCheckUploading ? (
                                  <>
                                    <RefreshCw
                                      size={16}
                                      className="animate-spin inline mr-1"
                                    />
                                    در حال آپلود...
                                  </>
                                ) : (
                                  "ثبت چک ضمانت"
                                )}
                              </button>
                            </div>
                          )}

                          {hasGuaranteeChecks(selectedCustomer) && (
                            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-sm flex items-center gap-2">
                              <CheckCircle size={18} />
                              چک ضمانت با موفقیت ثبت شده است.
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* =========================================================
                Footer
            ========================================================= */}

            <div className="p-6 border-t border-white/10 bg-[#F7F7F7]! flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <span className="text-xs text-blue-600 leading-relaxed">
                {areChecksCompleted(selectedCustomer)
                  ? "تمام مراحل فعال‌سازی اقساط تکمیل شده است."
                  : isCustomerApproved(selectedCustomer)
                  ? !hasPaymentChecks(selectedCustomer)
                    ? "مشخصات و مدارک مشتری تأیید شده‌اند؛ چک‌های پرداختی هنوز بارگذاری نشده‌اند."
                    : !hasGuaranteeChecks(selectedCustomer)
                    ? "چک‌های پرداختی ثبت شده‌اند؛ چک ضمانت بارگذاری نشده است."
                    : !isGuaranteeCheckApproved(selectedCustomer)
                    ? "چک ضمانت در انتظار تأیید دفتر مرکزی است."
                    : "وضعیت تأیید مشتری توسط دفتر مرکزی تعیین می‌شود."
                  : "وضعیت تأیید مشتری توسط دفتر مرکزی تعیین می‌شود."}
              </span>

              <div className="flex gap-2">
                <a
                  href={`tel:${selectedCustomer.phone}`}
                  className="bg-[#DDDDDD] hover:bg-[#DCDCDC] text-slate-900 font-semibold text-xs px-5 py-3 rounded-2xl border border-white/10 text-center transition-all active:scale-95 cursor-pointer"
                >
                  تماس با مشتری
                </a>

                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer"
                >
                  بستن پرونده
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          Lightbox
      ========================================================= */}

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
        >
          <button
            onClick={(event) => {
              event.stopPropagation();
              setLightboxImage(null);
            }}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-all cursor-pointer"
          >
            <X size={20} />
          </button>

          <div
            className="relative max-w-5xl max-h-[88vh]"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={lightboxImage}
              alt="نمایش بزرگ مدرک یا چک"
              className="max-w-full max-h-[82vh] rounded-2xl border border-white/20 shadow-2xl object-contain"
            />

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-xs bg-black/60 px-4 py-2 rounded-full">
              برای خروج کلیک کنید
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRMView;
