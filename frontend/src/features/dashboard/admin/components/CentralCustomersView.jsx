import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  User,
  Building,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  PauseCircle,
  Ban,
  ShieldCheck,
  FileText,
  Calendar,
  Smartphone,
  MapPin,
  X,
  RotateCcw,
  Lock,
  Unlock,
  CreditCard,
  Image as ImageIcon,
  Eye,
  Briefcase,
  ShoppingBag,
  Activity,
  WalletCards,
  ChevronLeft,
  ExternalLink,
} from "lucide-react";

import { LiquidGlass } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlass";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const CENTRAL_CUSTOMERS_LIST_URL = `${API_BASE_URL}/central/customers/`;

const getCustomerDetailsUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/`;

const getCustomerFinancialProfileUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/financial-profile/`;

const getCustomerDocumentsUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/documents/`;

const getCustomerApproveUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/approve/`;

const getCustomerRejectUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/reject/`;

const getCustomerSuspendUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/suspend/`;

const getCustomerActivateUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/activate/`;

const getCustomerBlockUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/block/`;

const getCustomerUnblockUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/unblock/`;

const getSaleChecksUrl = (saleId) =>
  `${API_BASE_URL}/central/installment-sales/${saleId}/checks/`;

const getCheckApproveUrl = (checkId) =>
  `${API_BASE_URL}/central/checks/${checkId}/approve/`;

const getCheckRejectUrl = (checkId) =>
  `${API_BASE_URL}/central/checks/${checkId}/reject/`;

/*
|--------------------------------------------------------------------------
| Guarantee check endpoints (central)
|--------------------------------------------------------------------------
*/

const getCustomerGuaranteeChecksUrl = (customerId) =>
  `${API_BASE_URL}/central/customers/${customerId}/guarantee-checks/`;

const getGuaranteeCheckApproveUrl = (checkId) =>
  `${API_BASE_URL}/central/customers/guarantee-checks/${checkId}/approve/`;

const getGuaranteeCheckRejectUrl = (checkId) =>
  `${API_BASE_URL}/central/customers/guarantee-checks/${checkId}/reject/`;

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const normalizeListResponse = (data, fallbackKeys = []) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  for (const key of fallbackKeys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  return [];
};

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

  return file.file_url || file.url || file.file || file.fileUrl || "";
};

const formatMoney = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  try {
    return `${Number(value).toLocaleString("fa-IR")} تومان`;
  } catch {
    return `${value} تومان`;
  }
};

const formatNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  try {
    return Number(value).toLocaleString("fa-IR");
  } catch {
    return value;
  }
};

const formatDate = (value) => {
  if (!value) {
    return "-";
  }

  try {
    return new Date(value).toLocaleDateString("fa-IR");
  } catch {
    return "-";
  }
};

const getInstallmentStatusInfo = (installment) => {
  if (installment?.is_paid) {
    return {
      label: "پرداخت شده",
      className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/25",
      icon: CheckCircle,
    };
  }

  if (installment?.due_date && new Date(installment.due_date) < new Date()) {
    return {
      label: "سررسید گذشته",
      className: "bg-red-500/10 text-red-600 border-red-500/25",
      icon: AlertTriangle,
    };
  }

  return {
    label: "در انتظار پرداخت",
    className: "bg-amber-500/10 text-amber-600 border-amber-500/25",
    icon: Clock,
  };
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

const getStatusInfo = (status) => {
  switch (status) {
    case "APPROVED":
      return {
        label: "تأیید شده",
        icon: CheckCircle,
        className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/25",
      };

    case "PENDING":
      return {
        label: "در انتظار بررسی",
        icon: Clock,
        className: "bg-amber-500/10 text-amber-600 border-amber-500/25",
      };

    case "DOCUMENT_REVIEW":
      return {
        label: "بررسی مدارک",
        icon: FileText,
        className: "bg-blue-500/10 text-blue-600 border-blue-500/25",
      };

    case "CREDIT_REVIEW":
      return {
        label: "بررسی اعتبار",
        icon: ShieldCheck,
        className: "bg-purple-500/10 text-purple-600 border-purple-500/25",
      };

    case "REJECTED":
      return {
        label: "رد شده",
        icon: XCircle,
        className: "bg-red-500/10 text-red-600 border-red-500/25",
      };

    case "SUSPENDED":
      return {
        label: "معلق",
        icon: PauseCircle,
        className: "bg-orange-500/10 text-orange-600 border-orange-500/25",
      };

    case "BLOCKED":
      return {
        label: "مسدود",
        icon: Ban,
        className: "bg-slate-700/10 text-slate-700 border-slate-700/25",
      };

    default:
      return {
        label: status || "نامشخص",
        icon: AlertTriangle,
        className: "bg-slate-500/10 text-slate-600 border-slate-500/25",
      };
  }
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export const CentralCustomersView = ({ glassStyle }) => {
  const [customers, setCustomers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [activeTab, setActiveTab] = useState("overview");

  const [customerDocuments, setCustomerDocuments] = useState([]);

  const [lightboxImage, setLightboxImage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [rejectReason, setRejectReason] = useState("");
  const [suspendReason, setSuspendReason] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showSuspendForm, setShowSuspendForm] = useState(false);
  const [showBlockForm, setShowBlockForm] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | State for payment checks (central review)
  |--------------------------------------------------------------------------
  */

  const [paymentChecks, setPaymentChecks] = useState([]);
  const [paymentChecksLoading, setPaymentChecksLoading] = useState(false);
  const [paymentChecksError, setPaymentChecksError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | State for guarantee checks (central review)
  |--------------------------------------------------------------------------
  */

  const [guaranteeChecks, setGuaranteeChecks] = useState([]);
  const [guaranteeChecksLoading, setGuaranteeChecksLoading] = useState(false);
  const [guaranteeChecksError, setGuaranteeChecksError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | Reject modal shared state (used for both payment and guarantee checks)
  |--------------------------------------------------------------------------
  */

  const [checkRejectReason, setCheckRejectReason] = useState("");
  const [showCheckRejectForm, setShowCheckRejectForm] = useState(false);
  const [selectedCheckId, setSelectedCheckId] = useState(null);
  const [checkActionLoading, setCheckActionLoading] = useState(false);
  const [rejectCheckType, setRejectCheckType] = useState(null); // 'payment' or 'guarantee'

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
  | Authentication
  |--------------------------------------------------------------------------
  */

  const getToken = () => {
    if (typeof window === "undefined") {
      return null;
    }

    return (
      localStorage.getItem("access_token") ||
      localStorage.getItem("access") ||
      localStorage.getItem("token")
    );
  };

  const getAuthHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),
    };
  };

  /*
  |--------------------------------------------------------------------------
  | API helpers
  |--------------------------------------------------------------------------
  */

  const parseResponse = async (response) => {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || data.error || data.message || "خطا در ارتباط با سرور"
      );
    }

    return data;
  };

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(CENTRAL_CUSTOMERS_LIST_URL, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await parseResponse(response);

      const customersList = normalizeListResponse(data);
      setCustomers(customersList);

      // Fetch financial profile for all customers in background to populate plan info
      Promise.allSettled(
        customersList.map((customer) =>
          fetchCustomerFinancialProfile(customer.id)
        )
      ).catch(() => {
        // Silently fail - errors are already logged inside the function
      });
    } catch (error) {
      console.error("Fetch central customers error:", error);

      setError(error.message || "دریافت لیست مشتریان با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerFinancialProfile = async (customerId) => {
    try {
      const response = await fetch(getCustomerFinancialProfileUrl(customerId), {
        method: "GET",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        console.warn(
          "Financial profile fetch failed for customer",
          customerId,
          response.status
        );
        return;
      }

      const financialData = await parseResponse(response);

      // Update the main customers list with plan info from financial profile
      setCustomers((prevCustomers) =>
        prevCustomers.map((c) => {
          if (c.id !== customerId) return c;
          const sale = financialData.sale || {};
          const salePlan = sale.plan || null;
          return {
            ...c,
            salePlan: salePlan,
            credit: financialData.credit || c.credit,
            sale: sale,
          };
        })
      );
    } catch (error) {
      console.error("Fetch financial profile error:", error);
    }
  };

  const fetchCustomerDetails = async (customerId) => {
    try {
      setDetailsLoading(true);
      setActionError("");
      setActionSuccess("");

      // Fetch both base customer details and financial profile in parallel
      const [detailsResponse, financialResponse] = await Promise.all([
        fetch(getCustomerDetailsUrl(customerId), {
          method: "GET",
          headers: getAuthHeaders(),
        }),
        fetch(getCustomerFinancialProfileUrl(customerId), {
          method: "GET",
          headers: getAuthHeaders(),
        }),
      ]);

      const detailsData = await parseResponse(detailsResponse);
      const financialData = await parseResponse(financialResponse);

      // Merge: base customer data + financial data (credit, sale, installments summary, etc.)
      const mergedCustomer = {
        ...(detailsData.customer || detailsData),
        ...financialData,
        // keep the original customer object from details if exists, but overwrite with financial customer if needed
        // we prefer the base details for customer info
        customer: detailsData.customer || detailsData,
      };

      console.log("Financial profile data:", financialData);
      console.log("Sale data:", financialData.sale);
      console.log("Plan data:", financialData.sale?.plan);

      setSelectedCustomer(mergedCustomer);
    } catch (error) {
      console.error("Fetch customer details error:", error);

      setActionError(error.message || "دریافت جزئیات مشتری با خطا مواجه شد.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const fetchCustomerDocuments = async (customerId) => {
    try {
      setDocumentsLoading(true);

      const response = await fetch(getCustomerDocumentsUrl(customerId), {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await parseResponse(response);

      setCustomerDocuments(normalizeListResponse(data, ["documents"]));
    } catch (error) {
      console.error("Fetch customer documents error:", error);

      setActionError(error.message || "دریافت مدارک مشتری با خطا مواجه شد.");
    } finally {
      setDocumentsLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Fetch payment checks for a sale (central review)
  |--------------------------------------------------------------------------
  */

  const fetchPaymentChecks = async (saleId) => {
    if (!saleId) {
      setPaymentChecksError("شناسه فروش برای دریافت چک‌ها موجود نیست.");
      return;
    }

    try {
      setPaymentChecksLoading(true);
      setPaymentChecksError("");

      const response = await fetch(getSaleChecksUrl(saleId), {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await parseResponse(response);
      const checks = normalizeListResponse(data, ["checks", "results"]);
      setPaymentChecks(checks);
    } catch (error) {
      console.error("Fetch payment checks error:", error);
      setPaymentChecksError(
        error.message || "دریافت چک‌های پرداختی با خطا مواجه شد."
      );
    } finally {
      setPaymentChecksLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Fetch guarantee checks for a customer (central review)
  |--------------------------------------------------------------------------
  */

  const fetchGuaranteeChecks = async (customerId) => {
    if (!customerId) {
      setGuaranteeChecksError("شناسه مشتری برای دریافت چک‌ها موجود نیست.");
      return;
    }

    try {
      setGuaranteeChecksLoading(true);
      setGuaranteeChecksError("");

      const response = await fetch(getCustomerGuaranteeChecksUrl(customerId), {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await parseResponse(response);
      const checks = normalizeListResponse(data, ["results", "checks"]);
      setGuaranteeChecks(checks);
    } catch (error) {
      console.error("Fetch guarantee checks error:", error);
      setGuaranteeChecksError(
        error.message || "دریافت چک‌های ضمانت با خطا مواجه شد."
      );
    } finally {
      setGuaranteeChecksLoading(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Approve / Reject a payment check
  |--------------------------------------------------------------------------
  */

  const handleApprovePaymentCheck = async (checkId) => {
    try {
      setCheckActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(getCheckApproveUrl(checkId), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({}),
      });

      const data = await parseResponse(response);

      setActionSuccess(data.message || "چک با موفقیت تأیید شد.");

      // Refresh checks after action
      const saleId = selectedCustomer?.sale?.id || selectedCustomer?.saleId;
      if (saleId) {
        await fetchPaymentChecks(saleId);
      }

      // Also refresh customer details to update any related info
      if (selectedCustomer) {
        await fetchCustomerDetails(selectedCustomer.id);
      }
    } catch (error) {
      console.error("Approve payment check error:", error);
      setActionError(error.message || "تأیید چک با خطا مواجه شد.");
    } finally {
      setCheckActionLoading(false);
      setSelectedCheckId(null);
      setShowCheckRejectForm(false);
      setCheckRejectReason("");
      setRejectCheckType(null);
    }
  };

  const handleRejectPaymentCheck = async (checkId) => {
    if (!checkRejectReason.trim()) {
      setActionError("لطفاً دلیل رد چک را وارد کنید.");
      return;
    }

    try {
      setCheckActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(getCheckRejectUrl(checkId), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason: checkRejectReason.trim() }),
      });

      const data = await parseResponse(response);

      setActionSuccess(data.message || "چک با موفقیت رد شد.");

      // Refresh checks after action
      const saleId = selectedCustomer?.sale?.id || selectedCustomer?.saleId;
      if (saleId) {
        await fetchPaymentChecks(saleId);
      }

      // Also refresh customer details to update any related info
      if (selectedCustomer) {
        await fetchCustomerDetails(selectedCustomer.id);
      }
    } catch (error) {
      console.error("Reject payment check error:", error);
      setActionError(error.message || "رد چک با خطا مواجه شد.");
    } finally {
      setCheckActionLoading(false);
      setSelectedCheckId(null);
      setShowCheckRejectForm(false);
      setCheckRejectReason("");
      setRejectCheckType(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Approve / Reject a guarantee check
  |--------------------------------------------------------------------------
  */

  const handleApproveGuaranteeCheck = async (checkId) => {
    try {
      setCheckActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(getGuaranteeCheckApproveUrl(checkId), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({}),
      });

      const data = await parseResponse(response);

      setActionSuccess(data.message || "چک ضمانت با موفقیت تأیید شد.");

      // Refresh guarantee checks after action
      if (selectedCustomer) {
        await fetchGuaranteeChecks(selectedCustomer.id);
        await fetchCustomerDetails(selectedCustomer.id);
      }
    } catch (error) {
      console.error("Approve guarantee check error:", error);
      setActionError(error.message || "تأیید چک ضمانت با خطا مواجه شد.");
    } finally {
      setCheckActionLoading(false);
      setSelectedCheckId(null);
      setShowCheckRejectForm(false);
      setCheckRejectReason("");
      setRejectCheckType(null);
    }
  };

  const handleRejectGuaranteeCheck = async (checkId) => {
    if (!checkRejectReason.trim()) {
      setActionError("لطفاً دلیل رد چک ضمانت را وارد کنید.");
      return;
    }

    try {
      setCheckActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(getGuaranteeCheckRejectUrl(checkId), {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason: checkRejectReason.trim() }),
      });

      const data = await parseResponse(response);

      setActionSuccess(data.message || "چک ضمانت با موفقیت رد شد.");

      // Refresh guarantee checks after action
      if (selectedCustomer) {
        await fetchGuaranteeChecks(selectedCustomer.id);
        await fetchCustomerDetails(selectedCustomer.id);
      }
    } catch (error) {
      console.error("Reject guarantee check error:", error);
      setActionError(error.message || "رد چک ضمانت با خطا مواجه شد.");
    } finally {
      setCheckActionLoading(false);
      setSelectedCheckId(null);
      setShowCheckRejectForm(false);
      setCheckRejectReason("");
      setRejectCheckType(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Generic reject form submission handler based on type
  |--------------------------------------------------------------------------
  */

  const handleRejectCheckConfirm = () => {
    if (!selectedCheckId) return;

    if (rejectCheckType === "payment") {
      handleRejectPaymentCheck(selectedCheckId);
    } else if (rejectCheckType === "guarantee") {
      handleRejectGuaranteeCheck(selectedCheckId);
    } else {
      setActionError("نوع چک مشخص نیست.");
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Customer selection
  |--------------------------------------------------------------------------
  */

  const openCustomer = async (customer) => {
    setSelectedCustomer(customer);
    setActiveTab("overview");

    setActionError("");
    setActionSuccess("");
    setCustomerDocuments([]);
    setPaymentChecks([]);
    setGuaranteeChecks([]);

    await Promise.all([
      fetchCustomerDetails(customer.id),
      fetchCustomerDocuments(customer.id),
    ]);
  };

  /*
  |--------------------------------------------------------------------------
  | Derived customer data
  |--------------------------------------------------------------------------
  */

  const customerSales = useMemo(() => {
    if (!selectedCustomer) {
      return [];
    }

    // Try to get sales from the new financial profile 'sale' object (as a single sale)
    // If that exists, treat it as an array with one sale
    if (selectedCustomer.sale) {
      // If sale is an object, wrap it
      if (
        typeof selectedCustomer.sale === "object" &&
        !Array.isArray(selectedCustomer.sale)
      ) {
        return [selectedCustomer.sale];
      }
      // If it's already an array, use it
      if (Array.isArray(selectedCustomer.sale)) {
        return selectedCustomer.sale;
      }
    }

    // Fallback to old installment_sales
    return normalizeListResponse(
      selectedCustomer.installment_sales ||
        selectedCustomer.sales ||
        selectedCustomer.installmentSales
    );
  }, [selectedCustomer]);

  const installments = useMemo(() => {
    if (!selectedCustomer) {
      return [];
    }

    // If we have a list of installments from the old API, use that (it has full details)
    if (Array.isArray(selectedCustomer.installments)) {
      return selectedCustomer.installments;
    }

    // Otherwise try to build from sales
    const result = [];

    customerSales.forEach((sale) => {
      const saleInstallments = sale.installments || [];

      saleInstallments.forEach((installment) => {
        result.push({
          ...installment,
          sale_id: installment.sale_id || sale.id,
          sale,
        });
      });
    });

    return result;
  }, [selectedCustomer, customerSales]);

  // Note: we won't use the old customerChecks from derived data for guarantee checks;
  // we'll use the API-fetched guaranteeChecks state instead.
  const installmentChecks = useMemo(() => {
    // For payment checks we use the API-fetched paymentChecks state, but we keep this for consistency if needed.
    // In the UI we use paymentChecks directly.
    return paymentChecks;
  }, [paymentChecks]);

  // Use financial profile data for installments summary if available
  const installmentsSummary = useMemo(() => {
    if (!selectedCustomer?.installments) return null;
    // If installments is an object with summary fields (from financial profile)
    if (
      typeof selectedCustomer.installments === "object" &&
      !Array.isArray(selectedCustomer.installments) &&
      selectedCustomer.installments.total_count !== undefined
    ) {
      return selectedCustomer.installments;
    }
    return null;
  }, [selectedCustomer]);

  const paidInstallments = useMemo(() => {
    if (installmentsSummary) {
      return installmentsSummary.paid_count || 0;
    }
    return installments.filter((item) => item.is_paid === true).length;
  }, [installments, installmentsSummary]);

  const overdueInstallments = useMemo(() => {
    if (installmentsSummary) {
      return installmentsSummary.overdue_count || 0;
    }
    return installments.filter(
      (item) =>
        !item.is_paid && item.due_date && new Date(item.due_date) < new Date()
    ).length;
  }, [installments, installmentsSummary]);

  const totalInstallments = useMemo(() => {
    if (installmentsSummary) {
      return installmentsSummary.total_count || 0;
    }
    return installments.length;
  }, [installments, installmentsSummary]);

  const installmentProgress =
    totalInstallments > 0
      ? Math.round((paidInstallments / totalInstallments) * 100)
      : 0;

  // Get credit score from financial profile
  const creditScore = useMemo(() => {
    return (
      selectedCustomer?.credit?.credit_score ??
      selectedCustomer?.credit_score ??
      0
    );
  }, [selectedCustomer]);

  // Get payments summary
  const paymentsSummary = useMemo(() => {
    return selectedCustomer?.payments || null;
  }, [selectedCustomer]);

  // Get invoice summary
  const invoiceSummary = useMemo(() => {
    return selectedCustomer?.invoice || null;
  }, [selectedCustomer]);

  // Get banking info
  const bankingInfo = useMemo(() => {
    return selectedCustomer?.banking || null;
  }, [selectedCustomer]);

  /*
  |--------------------------------------------------------------------------
  | Search / filter
  |--------------------------------------------------------------------------
  */

  // Extract all available plans from customers (for filtering)
  const availablePlans = useMemo(() => {
    const plans = new Set();
    customers.forEach((customer) => {
      if (customer.salePlan?.name) {
        plans.add(customer.salePlan.name);
      }
    });
    return Array.from(plans).sort();
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return customers.filter((customer) => {
      const matchesSearch =
        customer.full_name?.toLowerCase().includes(search) ||
        customer.national_id?.toLowerCase().includes(search) ||
        customer.mobile_number?.toLowerCase().includes(search) ||
        customer.shop_name?.toLowerCase().includes(search) ||
        customer.shop_id?.toString().includes(search);

      const matchesStatus =
        statusFilter === "all" || customer.status === statusFilter;

      let matchesPlan = true;
      if (planFilter !== "all") {
        const customerPlan = customer.salePlan?.name || "-";
        matchesPlan = customerPlan === planFilter;
      }

      return matchesSearch && matchesStatus && matchesPlan;
    });
  }, [customers, searchTerm, statusFilter, planFilter]);

  /*
  |--------------------------------------------------------------------------
  | Customer actions
  |--------------------------------------------------------------------------
  */

  const performCustomerAction = async (action, url, payload = {}) => {
    if (!selectedCustomer) {
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(url, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await parseResponse(response);

      setActionSuccess(data.message || "عملیات با موفقیت انجام شد.");

      await fetchCustomers();

      await fetchCustomerDetails(selectedCustomer.id);

      await fetchCustomerDocuments(selectedCustomer.id);
    } catch (error) {
      console.error(`Customer ${action} error:`, error);

      setActionError(error.message || "عملیات با خطا مواجه شد.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveCustomer = async () => {
    await performCustomerAction(
      "approve",
      getCustomerApproveUrl(selectedCustomer.id)
    );
  };

  const handleRejectCustomer = async () => {
    const reason = rejectReason.trim();

    if (!reason) {
      setActionError("لطفاً دلیل رد مشتری را وارد کنید.");
      return;
    }

    await performCustomerAction(
      "reject",
      getCustomerRejectUrl(selectedCustomer.id),
      { reason }
    );

    setRejectReason("");
    setShowRejectForm(false);
  };

  const handleSuspendCustomer = async () => {
    const reason = suspendReason.trim();

    if (!reason) {
      setActionError("لطفاً دلیل تعلیق مشتری را وارد کنید.");
      return;
    }

    await performCustomerAction(
      "suspend",
      getCustomerSuspendUrl(selectedCustomer.id),
      { reason }
    );

    setSuspendReason("");
    setShowSuspendForm(false);
  };

  const handleBlockCustomer = async () => {
    const reason = blockReason.trim();

    if (!reason) {
      setActionError("لطفاً دلیل مسدود کردن مشتری را وارد کنید.");
      return;
    }

    await performCustomerAction(
      "block",
      getCustomerBlockUrl(selectedCustomer.id),
      { reason }
    );

    setBlockReason("");
    setShowBlockForm(false);
  };

  const handleActivateCustomer = async () => {
    await performCustomerAction(
      "activate",
      getCustomerActivateUrl(selectedCustomer.id)
    );
  };

  const handleUnblockCustomer = async () => {
    await performCustomerAction(
      "unblock",
      getCustomerUnblockUrl(selectedCustomer.id)
    );
  };

  const closeCustomerModal = () => {
    if (actionLoading) {
      return;
    }

    setSelectedCustomer(null);
    setCustomerDocuments([]);
    setPaymentChecks([]);
    setGuaranteeChecks([]);
    setLightboxImage(null);

    setActiveTab("overview");

    setActionError("");
    setActionSuccess("");

    setRejectReason("");
    setSuspendReason("");
    setBlockReason("");
    setCheckRejectReason("");
    setShowCheckRejectForm(false);
    setSelectedCheckId(null);
    setRejectCheckType(null);

    setShowRejectForm(false);
    setShowSuspendForm(false);
    setShowBlockForm(false);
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

    // When switching to payment_checks tab, fetch checks from central API
    if (activeTab === "payment_checks") {
      const saleId = selectedCustomer?.sale?.id || selectedCustomer?.saleId;
      if (saleId) {
        fetchPaymentChecks(saleId);
      } else {
        setPaymentChecksError("شناسه فروش برای دریافت چک‌ها موجود نیست.");
      }
    }

    // When switching to guarantee_checks tab, fetch guarantee checks from central API
    if (activeTab === "guarantee_checks") {
      const customerId = selectedCustomer?.id;
      if (customerId) {
        fetchGuaranteeChecks(customerId);
      } else {
        setGuaranteeChecksError("شناسه مشتری برای دریافت چک ضمانت موجود نیست.");
      }
    }
  }, [activeTab, selectedCustomer?.id]);

  /*
  |--------------------------------------------------------------------------
  | Tabs
  |--------------------------------------------------------------------------
  */

  const tabs = [
    {
      id: "overview",
      label: "نمای کلی پرونده",
      icon: Activity,
    },
    {
      id: "identity",
      label: "اطلاعات هویتی و شغلی",
      icon: User,
    },
    {
      id: "sales",
      label: "فروش‌ها و قراردادها",
      icon: ShoppingBag,
    },
    {
      id: "documents",
      label: "مدارک مشتری",
      icon: FileText,
    },
    {
      id: "installments",
      label: "جدول اقساط",
      icon: CreditCard,
    },
    {
      id: "payment_checks",
      label: "چک‌های پرداختی",
      icon: WalletCards,
    },
    {
      id: "guarantee_checks",
      label: "چک‌های ضمانت",
      icon: ShieldCheck,
    },
    {
      id: "management",
      label: "مدیریت پرونده",
      icon: ShieldCheck,
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  return (
    <div dir="rtl" className="space-y-6">
      {/* =========================================================
          PAGE HEADER
      ========================================================= */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
            مدیریت مرکزی مشتریان
          </h2>

          <p className={`text-xs ${textTertiary}`}>
            مشاهده، بررسی و مدیریت کامل پرونده مشتریان تمام فروشگاه‌ها
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-blue-600 font-bold">
          <span>تعداد کل مشتریان:</span>

          <span
            className={`${bgBadge} px-2.5 py-1 rounded-lg font-bold font-english ${textPrimary}`}
          >
            {customers.length} مشتری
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
            placeholder="جستجو بر اساس نام، کد ملی، شماره موبایل یا فروشگاه..."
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
            فیلتر:
          </span>

          {[
            {
              id: "all",
              label: "همه مشتریان",
            },
            {
              id: "PENDING",
              label: "در انتظار بررسی",
            },
            {
              id: "DOCUMENT_REVIEW",
              label: "بررسی مدارک",
            },
            {
              id: "CREDIT_REVIEW",
              label: "بررسی اعتبار",
            },
            {
              id: "APPROVED",
              label: "تأیید شده",
            },
            {
              id: "REJECTED",
              label: "رد شده",
            },
            {
              id: "SUSPENDED",
              label: "معلق",
            },
            {
              id: "BLOCKED",
              label: "مسدود",
            },
          ].map((button) => (
            <button
              key={button.id}
              onClick={() => setStatusFilter(button.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === button.id
                  ? "bg-[#0D6FFF] hover:bg-blue-600 text-white shadow-md"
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

              const StatusIcon = statusInfo.icon;

              return (
                <LiquidGlass
                  key={customer.id}
                  glassStyle={glassStyle}
                  className="p-5 flex flex-col justify-between bg-[#F7F7F7]! shadow-none! hover:scale-[1.02] active:scale-[0.99] transition-all cursor-pointer"
                  onClick={() => openCustomer(customer)}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs ${textTertiary} font-english`}>
                        مشتری #{customer.id}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusInfo.className}`}
                      >
                        <StatusIcon size={10} />

                        {statusInfo.label}
                      </span>
                    </div>

                    <div>
                      <h3 className={`text-lg font-bold ${textPrimary} mb-1`}>
                        {customer.full_name}
                      </h3>

                      <p className="text-xs text-[#0D6FFF] font-semibold flex items-center gap-1">
                        <Building size={11} />

                        {customer.shop_name ||
                          `فروشگاه #${customer.shop_id || "-"}`}
                      </p>
                    </div>

                    <div
                      className={`p-3.5 rounded-xl ${bgCard} border ${borderClass} space-y-2 text-xs`}
                    >
                      <div className="flex justify-between gap-3">
                        <span className={textSecondary}>کد ملی:</span>

                        <span
                          className={`${textPrimary} font-semibold font-english`}
                        >
                          {customer.national_id || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className={textSecondary}>موبایل:</span>

                        <span
                          className={`${textPrimary} font-semibold font-english`}
                        >
                          {customer.mobile_number || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className={textSecondary}>امتیاز اعتباری:</span>

                        <span
                          className={`${textPrimary} font-bold font-english`}
                        >
                          {customer.credit_score ?? 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between text-[11px]">
                      <span className={textSecondary}>تاریخ ثبت:</span>

                      <span className={`${textPrimary} font-bold font-english`}>
                        {formatDate(customer.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-indigo-500/10 flex justify-between items-center text-xs text-indigo-500 font-bold group">
                    <span>مشاهده پرونده کامل مشتری</span>

                    <span className="group-hover:-translate-x-1 transition-transform">
                      ←
                    </span>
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
              border: "1px solid rgba(255,255,255,0.16)",
              boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
            }}
            className="relative w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
          >
            {/* =====================================================
                HEADER
            ===================================================== */}

            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 shrink-0 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-600 border border-indigo-500/20">
                  <User size={22} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-xl font-bold text-slate-900 truncate">
                    {selectedCustomer.full_name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <p className="text-xs text-slate-500">
                      پرونده مشتری #{selectedCustomer.id}
                    </p>

                    <span className="text-slate-300">|</span>

                    <p className="text-xs text-[#0D6FFF] font-semibold">
                      {selectedCustomer.shop_name ||
                        `فروشگاه #${selectedCustomer.shop_id || "-"}`}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={closeCustomerModal}
                disabled={actionLoading}
                className="w-10 h-10 shrink-0 rounded-full hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 transition-all active:scale-95 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* =====================================================
                TABS
            ===================================================== */}

            <div className="px-6 pb-4 bg-[#F7F7F7]! border-b border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar">
              {tabs.map((tab) => {
                const TabIcon = tab.icon;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                      activeTab === tab.id
                        ? "border-[#0088FF] text-[#0088FF]"
                        : "border-transparent text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <TabIcon size={14} />

                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* =====================================================
                CONTENT
            ===================================================== */}

            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
              {detailsLoading ? (
                <div className="py-20 text-center text-slate-500 text-sm">
                  در حال دریافت پرونده کامل مشتری...
                </div>
              ) : (
                <>
                  {actionError && (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                      {actionError}
                    </div>
                  )}

                  {actionSuccess && (
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs">
                      {actionSuccess}
                    </div>
                  )}

                  {/* =================================================
                      OVERVIEW
                  ================================================= */}

                  {activeTab === "overview" && (
                    <div className="space-y-6">
                      {(() => {
                        const statusInfo = getStatusInfo(
                          selectedCustomer.status
                        );

                        const StatusIcon = statusInfo.icon;

                        return (
                          <div
                            className={`p-5 rounded-2xl border ${statusInfo.className}`}
                          >
                            <div className="flex items-start gap-3">
                              <StatusIcon
                                size={23}
                                className="mt-0.5 shrink-0"
                              />

                              <div className="flex-1">
                                <h4 className="font-bold text-sm">
                                  وضعیت فعلی پرونده: {statusInfo.label}
                                </h4>

                                <p className="text-xs mt-1 leading-relaxed">
                                  {selectedCustomer.status === "PENDING"
                                    ? "پرونده مشتری در انتظار بررسی دفتر مرکزی است."
                                    : selectedCustomer.status === "APPROVED"
                                    ? "مشتری توسط دفتر مرکزی تأیید شده است."
                                    : selectedCustomer.status === "REJECTED"
                                    ? "پرونده مشتری رد شده است."
                                    : selectedCustomer.status === "SUSPENDED"
                                    ? "پرونده مشتری موقتاً معلق شده است."
                                    : selectedCustomer.status === "BLOCKED"
                                    ? "پرونده مشتری مسدود شده است."
                                    : "وضعیت پرونده در سیستم ثبت شده است."}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Statistics */}

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          {
                            label: "امتیاز اعتباری",
                            value: creditScore,
                            icon: ShieldCheck,
                            color: "text-indigo-600",
                          },
                          {
                            label: "تعداد فروش",
                            value: customerSales.length,
                            icon: ShoppingBag,
                            color: "text-blue-600",
                          },
                          {
                            label: "تعداد اقساط",
                            value: totalInstallments,
                            icon: CreditCard,
                            color: "text-purple-600",
                          },
                          {
                            label: "اقساط پرداخت شده",
                            value: paidInstallments,
                            icon: CheckCircle,
                            color: "text-emerald-600",
                          },
                        ].map((item) => {
                          const Icon = item.icon;

                          return (
                            <div
                              key={item.label}
                              className="p-4 rounded-2xl bg-[#F7F7F7]! border border-slate-200 text-center"
                            >
                              <Icon
                                size={20}
                                className={`${item.color} mx-auto mb-2`}
                              />

                              <span className="block text-[10px] text-slate-500 mb-1">
                                {item.label}
                              </span>

                              <span className="text-lg font-bold font-english text-slate-900">
                                {formatNumber(item.value)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Customer / Shop */}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                            <User size={16} className="text-indigo-600" />
                            خلاصه اطلاعات مشتری
                          </h4>

                          <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-slate-200 space-y-3 text-xs">
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">
                                نام و نام خانوادگی:
                              </span>

                              <span className="text-slate-900 font-medium">
                                {selectedCustomer.full_name || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">کد ملی:</span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.national_id || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">موبایل:</span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.mobile_number || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">تاریخ ثبت:</span>

                              <span className="text-slate-900 font-medium font-english">
                                {formatDate(selectedCustomer.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                            <Building size={16} className="text-indigo-600" />
                            فروشگاه مربوطه
                          </h4>

                          <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-slate-200 space-y-3 text-xs">
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">
                                نام فروشگاه:
                              </span>

                              <span className="text-slate-900 font-medium">
                                {selectedCustomer.shop_name || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">
                                شناسه فروشگاه:
                              </span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.shop_id || "-"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Process */}

                      <div className="p-5 rounded-2xl bg-[#F7F7F7] border border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">
                              وضعیت تکمیل پرونده
                            </h4>

                            <p className="text-[11px] text-slate-500 mt-1">
                              وضعیت مدارک، چک‌ها و اقساط مشتری
                            </p>
                          </div>

                          <span className="text-xs font-bold text-indigo-600 font-english">
                            {installmentProgress}%
                          </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          {[
                            {
                              label: "بررسی",
                              complete: selectedCustomer.status === "APPROVED",
                            },
                            {
                              label: "مدارک",
                              complete: customerDocuments.length > 0,
                            },
                            {
                              label: "چک‌ها",
                              complete:
                                paymentChecks.length > 0 &&
                                guaranteeChecks.length > 0,
                            },
                            {
                              label: "اقساط",
                              complete: totalInstallments > 0,
                            },
                          ].map((step) => (
                            <div key={step.label} className="space-y-2">
                              <div
                                className={`h-2 rounded-full ${
                                  step.complete
                                    ? "bg-emerald-500"
                                    : "bg-slate-200"
                                }`}
                              />

                              <span className="text-[10px] text-slate-500 block text-center">
                                {step.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* =================================================
                      IDENTITY
                  ================================================= */}

                  {activeTab === "identity" && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                            <User size={16} className="text-indigo-600" />
                            اطلاعات هویتی و شناسنامه‌ای
                          </h4>

                          <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-slate-200 space-y-3.5 text-xs sm:text-sm">
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">
                                نام و نام خانوادگی:
                              </span>

                              <span className="text-slate-900 font-medium">
                                {selectedCustomer.full_name || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">نام پدر:</span>

                              <span className="text-slate-900 font-medium">
                                {selectedCustomer.father_name || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">کد ملی:</span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.national_id || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">
                                شماره موبایل:
                              </span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.mobile_number || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">کد پستی:</span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.postal_code || "-"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                            <Briefcase size={16} className="text-indigo-600" />
                            اطلاعات شغلی
                          </h4>

                          <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-slate-200 space-y-3.5 text-xs sm:text-sm">
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">شغل:</span>

                              <span className="text-slate-900 font-medium">
                                {selectedCustomer.occupation || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">محل کار:</span>

                              <span className="text-slate-900 font-medium">
                                {selectedCustomer.workplace_name || "-"}
                              </span>
                            </div>

                            <div className="flex justify-between gap-4">
                              <span className="text-slate-600">
                                تلفن محل کار:
                              </span>

                              <span className="text-slate-900 font-medium font-english">
                                {selectedCustomer.workplace_phone || "-"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="md:col-span-2 space-y-4">
                          <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                            <MapPin size={16} className="text-indigo-600" />
                            آدرس‌ها
                          </h4>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-slate-200">
                              <span className="text-xs text-slate-500 block mb-2">
                                آدرس محل سکونت
                              </span>

                              <p className="text-sm text-slate-900 leading-relaxed">
                                {selectedCustomer.address || "-"}
                              </p>
                            </div>

                            <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-slate-200">
                              <span className="text-xs text-slate-500 block mb-2">
                                آدرس محل کار
                              </span>

                              <p className="text-sm text-slate-900 leading-relaxed">
                                {selectedCustomer.workplace_address || "-"}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* =================================================
                      SALES
                  ================================================= */}

                  {activeTab === "sales" && (
                    <div className="space-y-6">
                      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-xs text-blue-700">
                        تمام فروش‌ها و قراردادهای قابل دسترسی از اطلاعات پرونده
                        مشتری
                      </div>

                      {customerSales.length === 0 ? (
                        <div className="py-14 text-center rounded-2xl bg-[#F7F7F7] border border-slate-200">
                          <ShoppingBag
                            size={40}
                            className="mx-auto mb-4 text-slate-300"
                          />

                          <h3 className="text-sm font-bold text-slate-700">
                            فروش یا قرارداد ثبت‌شده‌ای پیدا نشد
                          </h3>

                          <p className="text-xs text-slate-500 mt-2">
                            در اطلاعات فعلی پرونده، اطلاعات فروش در دسترس نیست.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {customerSales.map((sale, index) => {
                            // استفاده از فیلدهای جدید ساختار sale
                            const totalAmount =
                              sale.total_amount ?? sale.amount ?? 0;
                            // در ساختار جدید down_payment وجود ندارد، از ۰ استفاده می‌کنیم
                            const downPayment = sale.down_payment ?? 0;
                            // تعداد اقساط: از months استفاده می‌کنیم (در ساختار جدید موجود است)
                            const installmentsCount =
                              sale.months ?? sale.installments?.length ?? 0;
                            const saleStatus = sale.status || "فعال";
                            const saleId = sale.id || sale.sale_id || "-";
                            // تاریخ ایجاد: ممکن است created_at وجود داشته باشد یا خیر
                            const createdAt =
                              sale.created_at || sale.createdAt || null;

                            return (
                              <div
                                key={sale.id || index}
                                className="rounded-2xl bg-[#F7F7F7] border border-slate-200 p-5"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                                      <ShoppingBag size={18} />
                                    </div>

                                    <div>
                                      <h4 className="text-sm font-bold text-slate-900">
                                        فروش #{saleId}
                                      </h4>

                                      <p className="text-[10px] text-slate-500 mt-1">
                                        قرارداد / فروش مشتری
                                      </p>
                                      {sale.plan && (
                                        <span className="text-[9px] text-indigo-600 font-medium mt-0.5 block">
                                          {sale.plan.name ||
                                            sale.plan.code ||
                                            ""}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <span className="text-[10px] font-bold px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                                    {saleStatus}
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-500 block mb-1">
                                      مبلغ کل
                                    </span>

                                    <span className="text-xs font-bold text-slate-900">
                                      {formatMoney(totalAmount)}
                                    </span>
                                  </div>

                                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-500 block mb-1">
                                      پیش‌پرداخت
                                    </span>

                                    <span className="text-xs font-bold text-slate-900">
                                      {downPayment > 0
                                        ? formatMoney(downPayment)
                                        : "-"}
                                    </span>
                                  </div>

                                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-500 block mb-1">
                                      تعداد اقساط
                                    </span>

                                    <span className="text-xs font-bold font-english text-slate-900">
                                      {formatNumber(installmentsCount)}
                                    </span>
                                  </div>

                                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                                    <span className="text-[10px] text-slate-500 block mb-1">
                                      تاریخ
                                    </span>

                                    <span className="text-xs font-bold text-slate-900">
                                      {formatDate(createdAt)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* =================================================
                      DOCUMENTS
                  ================================================= */}

                  {activeTab === "documents" && (
                    <div className="space-y-6">
                      {documentsLoading ? (
                        <div className="py-14 text-center text-slate-500 text-sm">
                          در حال دریافت مدارک مشتری...
                        </div>
                      ) : (
                        <>
                          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-xs text-blue-700 flex items-center gap-2">
                            <FileText size={16} />
                            مدارک ثبت‌شده مشتری
                          </div>

                          {customerDocuments.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {customerDocuments.map((document) => {
                                const fileUrl = getFileUrl(document);

                                return (
                                  <div
                                    key={document.id}
                                    className="rounded-2xl border border-slate-200 bg-[#F7F7F7] p-4"
                                  >
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                      <h4 className="text-sm font-bold text-slate-800">
                                        {document.document_type_display ||
                                          document.document_type ||
                                          "مدرک مشتری"}
                                      </h4>

                                      {fileUrl && (
                                        <a
                                          href={fileUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:border-indigo-300 transition-all"
                                        >
                                          <ExternalLink size={14} />
                                        </a>
                                      )}
                                    </div>

                                    {fileUrl ? (
                                      <button
                                        onClick={() =>
                                          setLightboxImage(fileUrl)
                                        }
                                        className="w-full h-52 rounded-xl overflow-hidden border border-slate-200 cursor-zoom-in bg-slate-100"
                                      >
                                        <img
                                          src={fileUrl}
                                          alt={
                                            document.document_type_display ||
                                            document.document_type ||
                                            "مدرک مشتری"
                                          }
                                          className="w-full h-full object-cover"
                                        />
                                      </button>
                                    ) : (
                                      <div className="h-52 rounded-xl bg-slate-100 flex flex-col items-center justify-center text-sm text-slate-500">
                                        <ImageIcon
                                          size={34}
                                          className="mb-2 text-slate-300"
                                        />
                                        این مدرک تصویر قابل مشاهده ندارد.
                                      </div>
                                    )}

                                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
                                      <span>شناسه مدرک</span>

                                      <span className="font-english">
                                        #{document.id}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="py-14 text-center rounded-2xl bg-[#F7F7F7] border border-slate-200">
                              <FileText
                                size={40}
                                className="mx-auto mb-4 text-slate-300"
                              />

                              <h3 className="text-sm font-bold text-slate-700">
                                مدرکی ثبت نشده است
                              </h3>

                              <p className="text-xs text-slate-500 mt-2">
                                هیچ مدرکی برای این مشتری از API دریافت نشد.
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* =================================================
                      INSTALLMENTS
                  ================================================= */}

                  {activeTab === "installments" && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                          ["کل اقساط", totalInstallments],
                          ["پرداخت شده", paidInstallments],
                          ["معوق", overdueInstallments],
                          ["درصد پیشرفت", `${installmentProgress}%`],
                        ].map((item) => (
                          <div
                            key={item[0]}
                            className="p-4 rounded-2xl bg-[#F7F7F7] border border-slate-200 text-center"
                          >
                            <span className="block text-[10px] text-slate-500 mb-1">
                              {item[0]}
                            </span>

                            <span className="text-base font-bold font-english text-blue-700">
                              {item[1]}
                            </span>
                          </div>
                        ))}
                      </div>

                      {installments.length === 0 ? (
                        <div className="py-14 text-center rounded-2xl bg-[#F7F7F7] border border-slate-200">
                          <Lock
                            size={40}
                            className="mx-auto mb-4 text-slate-300"
                          />

                          <h3 className="text-sm font-bold text-slate-700">
                            اطلاعات اقساط موجود نیست
                          </h3>

                          <p className="text-xs text-slate-500 mt-2">
                            جدول اقساط در اطلاعات فعلی پرونده مشتری ثبت نشده
                            است.
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-2xl bg-[#F7F7F7] border border-slate-200 overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-right">
                              <thead className="bg-[#E7E7E7] border-b border-slate-200">
                                <tr>
                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    قسط
                                  </th>

                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    فروش
                                  </th>

                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    سررسید
                                  </th>

                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    مبلغ
                                  </th>

                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    پرداخت شده
                                  </th>

                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    وضعیت
                                  </th>

                                  <th className="px-4 py-3 font-bold text-slate-600">
                                    تاریخ پرداخت
                                  </th>
                                </tr>
                              </thead>

                              <tbody className="divide-y divide-slate-200">
                                {installments.map((installment, index) => {
                                  const statusInfo =
                                    getInstallmentStatusInfo(installment);
                                  const StatusIcon = statusInfo.icon;

                                  return (
                                    <tr
                                      key={
                                        installment.id || `installment-${index}`
                                      }
                                      className="hover:bg-white/70 transition-colors"
                                    >
                                      <td className="px-4 py-3 text-slate-900 font-bold font-english">
                                        #{installment.month_number ?? "-"}
                                      </td>

                                      <td className="px-4 py-3 text-slate-600 font-english">
                                        #
                                        {installment.sale_id ||
                                          installment.sale?.id ||
                                          "-"}
                                      </td>

                                      <td className="px-4 py-3 text-slate-700 font-english">
                                        {formatDate(installment.due_date)}
                                      </td>

                                      <td className="px-4 py-3 text-slate-900 font-bold">
                                        {formatMoney(installment.amount)}
                                      </td>

                                      <td className="px-4 py-3 text-slate-900 font-semibold">
                                        {formatMoney(installment.paid_amount)}
                                      </td>

                                      <td className="px-4 py-3">
                                        <span
                                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold ${statusInfo.className}`}
                                        >
                                          <StatusIcon size={11} />

                                          {statusInfo.label}
                                        </span>
                                      </td>

                                      <td className="px-4 py-3 text-slate-600 font-english">
                                        {formatDate(installment.paid_at)}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* =================================================
                      PAYMENT CHECKS (Central Review)
                  ================================================= */}

                  {activeTab === "payment_checks" && (
                    <div className="space-y-6">
                      <div className="p-5 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-blue-700">
                        <div className="flex items-start gap-3">
                          <WalletCards size={22} className="mt-0.5" />

                          <div>
                            <h3 className="font-bold mb-1">
                              چک‌های پرداختی مشتری
                            </h3>

                            <p className="text-xs leading-relaxed">
                              تمام چک‌هایی که فروشگاه برای پرداخت اقساط مشتری
                              بارگذاری کرده است. وضعیت هر چک را تأیید یا رد
                              کنید.
                            </p>
                          </div>
                        </div>
                      </div>

                      {paymentChecksError && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                          {paymentChecksError}
                        </div>
                      )}

                      {paymentChecksLoading ? (
                        <div className="py-14 text-center text-slate-500 text-sm">
                          در حال دریافت چک‌های پرداختی...
                        </div>
                      ) : paymentChecks.length === 0 ? (
                        <div className="py-14 text-center rounded-2xl bg-[#F7F7F7] border border-slate-200">
                          <ImageIcon
                            size={40}
                            className="mx-auto mb-4 text-slate-300"
                          />

                          <h3 className="text-sm font-bold text-slate-700">
                            چک پرداختی ثبت نشده است
                          </h3>

                          <p className="text-xs text-slate-500 mt-2">
                            هیچ چک پرداختی برای این مشتری بارگذاری نشده است.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {paymentChecks.map((check) => {
                            const fileUrl = getFileUrl(check);
                            const statusInfo = getCheckStatusInfo(check.status);
                            const StatusIcon = statusInfo.icon;
                            const shopName =
                              check.shop_name || check.shop?.name || "نامشخص";

                            return (
                              <div
                                key={check.id}
                                className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
                              >
                                <div className="relative h-52 bg-slate-100 flex items-center justify-center">
                                  {fileUrl ? (
                                    <button
                                      onClick={() => setLightboxImage(fileUrl)}
                                      className="w-full h-full cursor-zoom-in"
                                    >
                                      <img
                                        src={fileUrl}
                                        alt="چک پرداختی"
                                        className="w-full h-full object-cover"
                                      />
                                    </button>
                                  ) : (
                                    <ImageIcon
                                      size={38}
                                      className="text-slate-300"
                                    />
                                  )}

                                  {fileUrl && (
                                    <button
                                      onClick={() => setLightboxImage(fileUrl)}
                                      className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-black/60 text-white flex items-center justify-center hover:bg-indigo-600 transition-all"
                                    >
                                      <Eye size={16} />
                                    </button>
                                  )}
                                </div>

                                <div className="p-4 space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full border font-bold ${statusInfo.className}`}
                                    >
                                      <StatusIcon size={10} />

                                      {statusInfo.label}
                                    </span>

                                    <span className="text-[10px] text-slate-500 font-bold">
                                      چک قسط
                                    </span>
                                  </div>

                                  <div className="space-y-2 text-xs">
                                    <div className="flex justify-between gap-3">
                                      <span className="text-slate-500">
                                        فروشگاه:
                                      </span>

                                      <span className="text-slate-900 font-semibold">
                                        {shopName}
                                      </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                      <span className="text-slate-500">
                                        بانک:
                                      </span>

                                      <span className="text-slate-900 font-semibold">
                                        {check.bank_name || "-"}
                                      </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                      <span className="text-slate-500">
                                        شماره چک:
                                      </span>

                                      <span className="text-slate-900 font-bold font-english">
                                        {check.check_number || "-"}
                                      </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                      <span className="text-slate-500">
                                        شماره قسط:
                                      </span>

                                      <span className="text-slate-900 font-bold font-english">
                                        {check.installment_id ||
                                          check.installment_number ||
                                          "-"}
                                      </span>
                                    </div>

                                    {check.rejection_reason && (
                                      <div className="mt-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-[10px]">
                                        <strong>دلیل رد:</strong>{" "}
                                        {check.rejection_reason}
                                      </div>
                                    )}
                                  </div>

                                  {/* Action buttons for central review */}
                                  {check.status === "PENDING" && (
                                    <div className="flex gap-2 mt-3">
                                      <button
                                        onClick={() =>
                                          handleApprovePaymentCheck(check.id)
                                        }
                                        disabled={checkActionLoading}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-all active:scale-95 cursor-pointer"
                                      >
                                        {checkActionLoading &&
                                        selectedCheckId === check.id &&
                                        rejectCheckType === "payment" ? (
                                          "در حال..."
                                        ) : (
                                          <CheckCircle
                                            size={14}
                                            className="inline ml-1"
                                          />
                                        )}
                                        تأیید
                                      </button>

                                      <button
                                        onClick={() => {
                                          setSelectedCheckId(check.id);
                                          setRejectCheckType("payment");
                                          setShowCheckRejectForm(true);
                                          setCheckRejectReason("");
                                          setActionError("");
                                        }}
                                        disabled={checkActionLoading}
                                        className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-all active:scale-95 cursor-pointer"
                                      >
                                        <XCircle
                                          size={14}
                                          className="inline ml-1"
                                        />
                                        رد
                                      </button>
                                    </div>
                                  )}

                                  {check.status === "APPROVED" && (
                                    <div className="mt-3 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs text-center font-semibold">
                                      <CheckCircle
                                        size={14}
                                        className="inline ml-1"
                                      />
                                      این چک تأیید شده است
                                    </div>
                                  )}

                                  {check.status === "REJECTED" && (
                                    <div className="mt-3 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs text-center font-semibold">
                                      <XCircle
                                        size={14}
                                        className="inline ml-1"
                                      />
                                      این چک رد شده است
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* =================================================
                      GUARANTEE CHECKS (Central Review)
                  ================================================= */}

                  {activeTab === "guarantee_checks" && (
                    <div className="space-y-6">
                      <div className="p-5 rounded-2xl bg-indigo-500/10 border border-[#0088FF] text-blue-700">
                        <div className="flex items-start gap-3">
                          <ShieldCheck size={22} className="mt-0.5" />

                          <div>
                            <h3 className="font-bold mb-1">
                              چک‌های ضمانت مشتری
                            </h3>

                            <p className="text-xs leading-relaxed">
                              تمام چک‌های ضمانت ثبت‌شده برای پرونده مشتری.
                            </p>
                          </div>
                        </div>
                      </div>

                      {guaranteeChecksError && (
                        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs">
                          {guaranteeChecksError}
                        </div>
                      )}

                      {guaranteeChecksLoading ? (
                        <div className="py-14 text-center text-slate-500 text-sm">
                          در حال دریافت چک‌های ضمانت...
                        </div>
                      ) : guaranteeChecks.length === 0 ? (
                        <div className="py-14 text-center rounded-2xl bg-[#F7F7F7] border border-slate-200">
                          <ShieldCheck
                            size={40}
                            className="mx-auto mb-4 text-slate-300"
                          />

                          <h3 className="text-sm font-bold text-slate-700">
                            چک ضمانتی ثبت نشده است
                          </h3>

                          <p className="text-xs text-slate-500 mt-2">
                            هیچ چک ضمانتی برای این مشتری بارگذاری نشده است.
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {guaranteeChecks.map((check) => {
                            const fileUrl = getFileUrl(check.file);
                            const statusInfo = getCheckStatusInfo(check.status);
                            const StatusIcon = statusInfo.icon;

                            return (
                              <div
                                key={check.id}
                                className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
                              >
                                <div className="relative h-52 bg-slate-100 flex items-center justify-center">
                                  {fileUrl ? (
                                    <button
                                      onClick={() => setLightboxImage(fileUrl)}
                                      className="w-full h-full cursor-zoom-in"
                                    >
                                      <img
                                        src={fileUrl}
                                        alt="چک ضمانت"
                                        className="w-full h-full object-cover"
                                      />
                                    </button>
                                  ) : (
                                    <ImageIcon
                                      size={38}
                                      className="text-slate-300"
                                    />
                                  )}

                                  {fileUrl && (
                                    <button
                                      onClick={() => setLightboxImage(fileUrl)}
                                      className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-black/60 text-white flex items-center justify-center hover:bg-indigo-600 transition-all"
                                    >
                                      <Eye size={16} />
                                    </button>
                                  )}
                                </div>

                                <div className="p-4 space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full border font-bold ${statusInfo.className}`}
                                    >
                                      <StatusIcon size={10} />

                                      {statusInfo.label}
                                    </span>

                                    <span className="text-[10px] text-purple-600 font-bold">
                                      چک ضمانت
                                    </span>
                                  </div>

                                  <div className="space-y-2 text-xs">
                                    <div className="flex justify-between gap-3">
                                      <span className="text-slate-500">
                                        شماره چک:
                                      </span>

                                      <span className="text-slate-900 font-bold font-english">
                                        {check.check_number || "-"}
                                      </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                      <span className="text-slate-500">
                                        بانک:
                                      </span>

                                      <span className="text-slate-900 font-semibold">
                                        {check.bank_name || "-"}
                                      </span>
                                    </div>

                                    {check.rejection_reason && (
                                      <div className="mt-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-[10px]">
                                        <strong>دلیل رد:</strong>{" "}
                                        {check.rejection_reason}
                                      </div>
                                    )}
                                  </div>

                                  {/* Action buttons for central review */}
                                  {check.status === "PENDING" && (
                                    <div className="flex gap-2 mt-3">
                                      <button
                                        onClick={() =>
                                          handleApproveGuaranteeCheck(check.id)
                                        }
                                        disabled={checkActionLoading}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-all active:scale-95 cursor-pointer"
                                      >
                                        {checkActionLoading &&
                                        selectedCheckId === check.id &&
                                        rejectCheckType === "guarantee" ? (
                                          "در حال..."
                                        ) : (
                                          <CheckCircle
                                            size={14}
                                            className="inline ml-1"
                                          />
                                        )}
                                        تأیید
                                      </button>

                                      <button
                                        onClick={() => {
                                          setSelectedCheckId(check.id);
                                          setRejectCheckType("guarantee");
                                          setShowCheckRejectForm(true);
                                          setCheckRejectReason("");
                                          setActionError("");
                                        }}
                                        disabled={checkActionLoading}
                                        className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs px-3 py-2 rounded-xl transition-all active:scale-95 cursor-pointer"
                                      >
                                        <XCircle
                                          size={14}
                                          className="inline ml-1"
                                        />
                                        رد
                                      </button>
                                    </div>
                                  )}

                                  {check.status === "APPROVED" && (
                                    <div className="mt-3 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs text-center font-semibold">
                                      <CheckCircle
                                        size={14}
                                        className="inline ml-1"
                                      />
                                      این چک ضمانت تأیید شده است
                                    </div>
                                  )}

                                  {check.status === "REJECTED" && (
                                    <div className="mt-3 p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 text-xs text-center font-semibold">
                                      <XCircle
                                        size={14}
                                        className="inline ml-1"
                                      />
                                      این چک ضمانت رد شده است
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Shared reject modal for guarantee checks */}
                      {showCheckRejectForm &&
                        rejectCheckType === "guarantee" && (
                          <div className="fixed inset-0 z-60 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                            <div
                              className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <h4 className="text-lg font-bold text-slate-900 mb-4">
                                رد چک ضمانت
                              </h4>

                              <p className="text-xs text-slate-500 mb-4">
                                لطفاً دلیل رد چک ضمانت را وارد کنید. این دلیل به
                                فروشگاه نمایش داده خواهد شد.
                              </p>

                              <textarea
                                value={checkRejectReason}
                                onChange={(e) =>
                                  setCheckRejectReason(e.target.value)
                                }
                                placeholder="دلیل رد چک ضمانت را وارد کنید..."
                                rows={4}
                                className="w-full rounded-2xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-red-500/20 resize-none"
                              />

                              {actionError && (
                                <div className="mt-2 text-red-600 text-xs">
                                  {actionError}
                                </div>
                              )}

                              <div className="flex gap-2 justify-end mt-4">
                                <button
                                  onClick={() => {
                                    setShowCheckRejectForm(false);
                                    setSelectedCheckId(null);
                                    setCheckRejectReason("");
                                    setRejectCheckType(null);
                                    setActionError("");
                                  }}
                                  disabled={checkActionLoading}
                                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                                >
                                  انصراف
                                </button>

                                <button
                                  onClick={handleRejectCheckConfirm}
                                  disabled={checkActionLoading}
                                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                                >
                                  {checkActionLoading
                                    ? "در حال ارسال..."
                                    : "تأیید رد چک"}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                    </div>
                  )}

                  {/* =================================================
                      MANAGEMENT
                  ================================================= */}

                  {activeTab === "management" && (
                    <div className="space-y-6">
                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="flex items-start gap-3">
                          <ShieldCheck
                            size={22}
                            className="text-indigo-600 mt-0.5"
                          />

                          <div>
                            <h3 className="font-bold text-sm text-slate-900">
                              مدیریت پرونده مشتری
                            </h3>

                            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                              عملیات مدیریتی این بخش فقط توسط کاربران مجاز دفتر
                              مرکزی انجام می‌شود.
                            </p>
                          </div>
                        </div>
                      </div>

                      {showRejectForm && (
                        <div className="p-5 rounded-2xl bg-red-500/5 border border-red-500/20 space-y-3">
                          <label className="text-xs font-bold text-red-600">
                            دلیل رد مشتری
                          </label>

                          <textarea
                            value={rejectReason}
                            onChange={(event) =>
                              setRejectReason(event.target.value)
                            }
                            placeholder="دلیل رد مشتری را وارد کنید..."
                            rows={4}
                            className="w-full rounded-2xl border border-red-500/20 bg-white p-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-red-500/20 resize-none"
                          />

                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => {
                                setShowRejectForm(false);
                                setRejectReason("");
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                            >
                              انصراف
                            </button>

                            <button
                              onClick={handleRejectCustomer}
                              disabled={actionLoading}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                            >
                              {actionLoading
                                ? "در حال ارسال..."
                                : "تأیید رد مشتری"}
                            </button>
                          </div>
                        </div>
                      )}

                      {showSuspendForm && (
                        <div className="p-5 rounded-2xl bg-orange-500/5 border border-orange-500/20 space-y-3">
                          <label className="text-xs font-bold text-orange-600">
                            دلیل تعلیق مشتری
                          </label>

                          <textarea
                            value={suspendReason}
                            onChange={(event) =>
                              setSuspendReason(event.target.value)
                            }
                            placeholder="دلیل تعلیق مشتری را وارد کنید..."
                            rows={4}
                            className="w-full rounded-2xl border border-orange-500/20 bg-white p-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-orange-500/20 resize-none"
                          />

                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => {
                                setShowSuspendForm(false);
                                setSuspendReason("");
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                            >
                              انصراف
                            </button>

                            <button
                              onClick={handleSuspendCustomer}
                              disabled={actionLoading}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 cursor-pointer"
                            >
                              {actionLoading
                                ? "در حال ارسال..."
                                : "تأیید تعلیق مشتری"}
                            </button>
                          </div>
                        </div>
                      )}

                      {showBlockForm && (
                        <div className="p-5 rounded-2xl bg-slate-900/5 border border-slate-500/20 space-y-3">
                          <label className="text-xs font-bold text-slate-700">
                            دلیل مسدود کردن مشتری
                          </label>

                          <textarea
                            value={blockReason}
                            onChange={(event) =>
                              setBlockReason(event.target.value)
                            }
                            placeholder="دلیل مسدود کردن مشتری را وارد کنید..."
                            rows={4}
                            className="w-full rounded-2xl border border-slate-500/20 bg-white p-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-500/20 resize-none"
                          />

                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => {
                                setShowBlockForm(false);
                                setBlockReason("");
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                            >
                              انصراف
                            </button>

                            <button
                              onClick={handleBlockCustomer}
                              disabled={actionLoading}
                              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 disabled:opacity-50 cursor-pointer"
                            >
                              {actionLoading
                                ? "در حال ارسال..."
                                : "تأیید مسدود کردن مشتری"}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Current status */}

                      <div className="p-5 rounded-2xl bg-[#F7F7F7] border border-slate-200">
                        <h4 className="text-sm font-bold text-slate-900 mb-4">
                          وضعیت فعلی
                        </h4>

                        <div className="flex items-center justify-between gap-4">
                          <span className="text-xs text-slate-500">
                            وضعیت پرونده
                          </span>

                          {(() => {
                            const statusInfo = getStatusInfo(
                              selectedCustomer.status
                            );

                            const StatusIcon = statusInfo.icon;

                            return (
                              <span
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-bold ${statusInfo.className}`}
                              >
                                <StatusIcon size={12} />

                                {statusInfo.label}
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Actions */}

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {selectedCustomer.status === "PENDING" && (
                          <>
                            <button
                              onClick={handleApproveCustomer}
                              disabled={actionLoading}
                              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
                            >
                              {actionLoading
                                ? "در حال پردازش..."
                                : "تأیید مشتری"}
                            </button>

                            <button
                              onClick={() => {
                                setShowRejectForm(true);
                                setShowSuspendForm(false);
                                setShowBlockForm(false);
                              }}
                              disabled={actionLoading}
                              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
                            >
                              رد مشتری
                            </button>
                          </>
                        )}

                        {selectedCustomer.status === "APPROVED" && (
                          <>
                            <button
                              onClick={() => {
                                setShowSuspendForm(true);
                                setShowRejectForm(false);
                                setShowBlockForm(false);
                              }}
                              disabled={actionLoading}
                              className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
                            >
                              تعلیق مشتری
                            </button>

                            <button
                              onClick={() => {
                                setShowBlockForm(true);
                                setShowRejectForm(false);
                                setShowSuspendForm(false);
                              }}
                              disabled={actionLoading}
                              className="bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
                            >
                              مسدود کردن مشتری
                            </button>
                          </>
                        )}

                        {selectedCustomer.status === "SUSPENDED" && (
                          <>
                            <button
                              onClick={handleActivateCustomer}
                              disabled={actionLoading}
                              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                            >
                              <RotateCcw size={15} />
                              فعال‌سازی مجدد
                            </button>

                            <button
                              onClick={() => {
                                setShowBlockForm(true);
                                setShowRejectForm(false);
                                setShowSuspendForm(false);
                              }}
                              disabled={actionLoading}
                              className="bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
                            >
                              مسدود کردن
                            </button>
                          </>
                        )}

                        {selectedCustomer.status === "BLOCKED" && (
                          <button
                            onClick={handleUnblockCustomer}
                            disabled={actionLoading}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                          >
                            <Unlock size={15} />
                            رفع مسدودی مشتری
                          </button>
                        )}

                        {selectedCustomer.status === "REJECTED" && (
                          <button
                            onClick={() => {
                              setShowRejectForm(true);
                              setShowSuspendForm(false);
                              setShowBlockForm(false);
                            }}
                            disabled={actionLoading}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
                          >
                            بررسی مجدد مشتری
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* =====================================================
                FOOTER
            ===================================================== */}

            <div className="p-6 border-t border-white/10 bg-[#F7F7F7]! flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="text-xs text-blue-600 leading-relaxed">
                <span>وضعیت پرونده:</span>

                <strong className="mr-1">
                  {getStatusInfo(selectedCustomer.status).label}
                </strong>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${selectedCustomer.mobile_number}`}
                  className="bg-[#DDDDDD] hover:bg-[#DCDCDC] text-slate-900 font-semibold text-xs px-5 py-3 rounded-2xl border border-white/10 text-center transition-all active:scale-95 cursor-pointer flex items-center gap-2"
                >
                  <Smartphone size={15} />
                  تماس با مشتری
                </a>

                <button
                  onClick={closeCustomerModal}
                  disabled={actionLoading}
                  className="bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 text-white font-semibold text-xs px-6 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer shadow-lg shadow-indigo-500/15"
                >
                  بستن پرونده
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          LIGHTBOX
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

export default CentralCustomersView;
