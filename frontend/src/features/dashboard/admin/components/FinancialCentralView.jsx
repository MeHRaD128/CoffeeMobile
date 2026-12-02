// FinancialCentralView.jsx - نسخه نهایی با اضافه شدن reactivate، activation toggle و پرینت مستقیم
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Users,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  AlertCircle,
  Building,
  User,
  Calendar,
  CreditCard,
  Shield,
  UserCheck,
  TrendingUp,
  Wallet,
  X,
  RefreshCw,
  Loader2,
  Truck,
  Check,
  ThumbsDown,
  Banknote,
  History,
  Ban,
  FileSignature,
  Printer,
  Download,
  Store,
  Power,
  PowerOff,
  RotateCcw,
} from "lucide-react";
import { LiquidGlass } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlass";

// ============================================================
//  Status Badge Components
// ============================================================

const DeliveryStatusBadge = ({ status }) => {
  const statusMap = {
    PENDING: {
      label: "در انتظار بررسی",
      color: "bg-amber-500/15 text-amber-600 border-amber-500/20",
      icon: Clock,
    },
    APPROVED: {
      label: "تأیید شده",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
      icon: CheckCircle,
    },
    REJECTED: {
      label: "رد شده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
      icon: XCircle,
    },
    CANCELLED: {
      label: "لغو شده",
      color: "bg-slate-500/15 text-slate-600 border-slate-500/20",
      icon: Ban,
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
    icon: AlertCircle,
  };
  const Icon = info.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      <Icon size={12} />
      {info.label}
    </span>
  );
};

const SettlementStatusBadge = ({ status }) => {
  const statusMap = {
    UNPAID: {
      label: "تسویه نشده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
    PARTIALLY_PAID: {
      label: "تسویه جزئی",
      color: "bg-amber-500/15 text-amber-600 border-amber-500/20",
    },
    PAID: {
      label: "تسویه کامل",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
};

const InvoiceStatusBadge = ({ status }) => {
  const statusMap = {
    DRAFT: { label: "پیش‌نویس", color: "bg-slate-500/15 text-slate-600" },
    ISSUED: {
      label: "صادر شده",
      color: "bg-blue-500/15 text-blue-600 border-blue-500/20",
    },
    PAID: {
      label: "پرداخت شده",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
    CANCELLED: {
      label: "لغو شده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
    REFUNDED: {
      label: "برگشت خورده",
      color: "bg-purple-500/15 text-purple-600 border-purple-500/20",
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
};

const IdentityStatusBadge = ({ verified }) => {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-emerald-500/15 text-emerald-600 border-emerald-500/20">
        <UserCheck size={12} />
        تأیید شده
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-rose-500/15 text-rose-600 border-rose-500/20">
      <AlertCircle size={12} />
      تأیید نشده
    </span>
  );
};

const InstallmentStatusBadge = ({ status }) => {
  const statusMap = {
    PAID: {
      label: "پرداخت شده",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
    PENDING: {
      label: "در انتظار پرداخت",
      color: "bg-amber-500/15 text-amber-600 border-amber-500/20",
    },
    OVERDUE: {
      label: "دیرکرد",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
};

const SaleStatusBadge = ({ status }) => {
  const statusMap = {
    DRAFT: { label: "پیش‌نویس", color: "bg-slate-500/15 text-slate-600" },
    ACTIVE: {
      label: "فعال",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
    COMPLETED: {
      label: "تکمیل شده",
      color: "bg-blue-500/15 text-blue-600 border-blue-500/20",
    },
    CANCELLED: {
      label: "لغو شده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
};

const ContractStatusBadge = ({ status }) => {
  const statusMap = {
    DRAFT: {
      label: "پیش‌نویس",
      color: "bg-slate-500/15 text-slate-600 border-slate-500/20",
    },
    ISSUED: {
      label: "صادر شده",
      color: "bg-blue-500/15 text-blue-600 border-blue-500/20",
    },
    APPROVED: {
      label: "تأیید شده",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
    CANCELLED: {
      label: "لغو شده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
    REJECTED: {
      label: "رد شده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
};

const ShopStatusBadge = ({ status }) => {
  const statusMap = {
    PENDING: {
      label: "در انتظار تأیید",
      color: "bg-amber-500/15 text-amber-600 border-amber-500/20",
    },
    APPROVED: {
      label: "تأیید شده",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
    REJECTED: {
      label: "رد شده",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
  };
  const info = statusMap[status] || {
    label: status || "نامشخص",
    color: "bg-slate-500/15 text-slate-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
};

// ============================================================
//  Helper Functions
// ============================================================

const formatMoney = (amount) => {
  const numericAmount = Number(amount || 0);
  return `${numericAmount.toLocaleString("fa-IR")} تومان`;
};

const formatDate = (date) => {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fa-IR");
};

const formatDateTime = (date) => {
  if (!date) return "—";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fa-IR");
};

const displayValue = (value, fallback = "نامشخص") => {
  if (value === null || value === undefined || value === "") return fallback;
  return value;
};

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const getAccessToken = () => {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("access_token") || localStorage.getItem("accessToken")
  );
};

const parseResponse = async (response) => {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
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
  return "عملیات با خطا مواجه شد.";
};

// ============================================================
//  Main Component
// ============================================================

export const FinancialCentralView = ({
  glassStyle,
  USERNAME,
  setActiveView,
}) => {
  // ---------- Theme ----------
  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";
  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";
  const hoverRow = isLight ? "hover:bg-indigo-500/5" : "hover:bg-white/5";

  // ---------- State ----------
  const [activeTab, setActiveTab] = useState("deliveries");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterShop, setFilterShop] = useState("all");

  // Main data
  const [deliveries, setDeliveries] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [shops, setShops] = useState([]);

  // Maps for display names
  const [shopMap, setShopMap] = useState({});
  const [customerMap, setCustomerMap] = useState({});

  // Detail modals
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [selectedShop, setSelectedShop] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailType, setDetailType] = useState(null);

  // Detail data
  const [deliveryDetail, setDeliveryDetail] = useState(null);
  const [invoiceDetail, setInvoiceDetail] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);
  const [contractDetail, setContractDetail] = useState(null);
  const [shopDetail, setShopDetail] = useState(null);
  const [shopTransactions, setShopTransactions] = useState([]);
  const [shopBankAccounts, setShopBankAccounts] = useState([]);

  // Customer detail sub-data
  const [customerSales, setCustomerSales] = useState([]);
  const [customerInstallments, setCustomerInstallments] = useState([]);
  const [customerChecks, setCustomerChecks] = useState([]);
  const [customerPayments, setCustomerPayments] = useState([]);
  const [customerInvoices, setCustomerInvoices] = useState([]);
  const [customerFinancialProfile, setCustomerFinancialProfile] =
    useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [selectedBankAccountId, setSelectedBankAccountId] = useState(null);

  // Action states
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [settleDescription, setSettleDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Contract cancel reason modal
  const [showCancelReasonModal, setShowCancelReasonModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [contractToCancel, setContractToCancel] = useState(null);

  // Error and success
  const [detailError, setDetailError] = useState("");
  const [detailSuccess, setDetailSuccess] = useState("");

  // PDF
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // ---------- Data fetching functions ----------

  const fetchDeliveries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/central/deliveries/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (filterShop !== "all") params.append("shop_id", filterShop);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      const list = Array.isArray(data) ? data : data.results || [];
      setDeliveries(list);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست تحویل‌ها");
      console.error("Fetch deliveries error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterShop]);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/central/shop-invoices/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all")
        params.append("settlement_status", filterStatus);
      if (filterShop !== "all") params.append("shop_id", filterShop);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      const list = Array.isArray(data) ? data : data.results || [];
      setInvoices(list);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست فاکتورها");
      console.error("Fetch invoices error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterShop]);

  const fetchShops = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/central/shops/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      const list = Array.isArray(data) ? data : data.results || [];
      setShops(list);
      const map = {};
      list.forEach((shop) => {
        map[shop.id] = shop.name || shop.shop_name || `فروشگاه ${shop.id}`;
      });
      setShopMap(map);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست فروشگاه‌ها");
      console.error("Fetch shops error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/central/customers/`;
      if (filterStatus === "verified") {
        url += `?identity_verified=true`;
      } else if (filterStatus === "unverified") {
        url += `?identity_verified=false`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      const list = Array.isArray(data) ? data : data.results || [];
      setCustomers(list);
      const map = {};
      list.forEach((c) => {
        map[c.id] = c.full_name || c.name || `مشتری ${c.id}`;
      });
      setCustomerMap(map);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست مشتریان");
      console.error("Fetch customers error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/central/contracts/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (filterShop !== "all") params.append("shop_id", filterShop);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      const list = Array.isArray(data) ? data : data.results || [];
      setContracts(list);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست قراردادها");
      console.error("Fetch contracts error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterShop]);

  // Load data on tab change
  useEffect(() => {
    if (activeTab === "deliveries") fetchDeliveries();
    else if (activeTab === "invoices") fetchInvoices();
    else if (activeTab === "customers") fetchCustomers();
    else if (activeTab === "contracts") fetchContracts();
    else if (activeTab === "shops") fetchShops();
  }, [
    activeTab,
    fetchDeliveries,
    fetchInvoices,
    fetchCustomers,
    fetchContracts,
    fetchShops,
  ]);

  // ============================================================
  //  Detail fetching
  // ============================================================

  const fetchDeliveryDetail = useCallback(async (deliveryId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("delivery");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/deliveries/${deliveryId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));
      setDeliveryDetail(data);
    } catch (err) {
      setDetailError(err.message || "خطا در دریافت جزئیات تحویل");
      console.error("Fetch delivery detail error:", err);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const fetchInvoiceDetail = useCallback(async (invoiceId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("invoice");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const invoiceResponse = await fetch(
        `${API_BASE_URL}/financial/central/shop-invoices/${invoiceId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const invoiceData = await parseResponse(invoiceResponse);
      if (!invoiceResponse.ok)
        throw new Error(extractBackendError(invoiceData));
      setInvoiceDetail(invoiceData);

      const shopId = invoiceData.shop || invoiceData.shop_id;
      if (shopId) {
        const bankResponse = await fetch(
          `${API_BASE_URL}/financial/central/shops/${shopId}/bank-accounts/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        let bankData = [];
        if (bankResponse.ok) {
          bankData = await parseResponse(bankResponse);
          bankData = Array.isArray(bankData)
            ? bankData
            : bankData.results || [];
        }
        setBankAccounts(bankData);
        const defaultAccount = bankData.find(
          (acc) => acc.is_default && acc.is_active
        );
        setSelectedBankAccountId(
          defaultAccount?.id || (bankData.length > 0 ? bankData[0].id : null)
        );
      } else {
        setBankAccounts([]);
        setSelectedBankAccountId(null);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در دریافت جزئیات فاکتور");
      console.error("Fetch invoice detail error:", err);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const fetchCustomerDetail = useCallback(
    async (customerId) => {
      setDetailLoading(true);
      setDetailError("");
      setDetailSuccess("");
      setDetailType("customer");
      try {
        const token = getAccessToken();
        if (!token) throw new Error("توکن ورود پیدا نشد.");

        const profileResponse = await fetch(
          `${API_BASE_URL}/financial/central/customers/${customerId}/financial-profile/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (profileResponse.ok) {
          const profileData = await parseResponse(profileResponse);
          setCustomerFinancialProfile(profileData);
        } else {
          setCustomerFinancialProfile(null);
        }

        const salesResponse = await fetch(
          `${API_BASE_URL}/financial/central/customers/${customerId}/sales/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (salesResponse.ok) {
          const salesData = await parseResponse(salesResponse);
          setCustomerSales(
            Array.isArray(salesData) ? salesData : salesData.results || []
          );
        } else {
          setCustomerSales([]);
        }

        const installmentsResponse = await fetch(
          `${API_BASE_URL}/financial/central/customers/${customerId}/installments/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (installmentsResponse.ok) {
          const installmentsData = await parseResponse(installmentsResponse);
          setCustomerInstallments(
            Array.isArray(installmentsData)
              ? installmentsData
              : installmentsData.results || []
          );
        } else {
          setCustomerInstallments([]);
        }

        const checksResponse = await fetch(
          `${API_BASE_URL}/financial/central/customers/${customerId}/checks/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (checksResponse.ok) {
          const checksData = await parseResponse(checksResponse);
          setCustomerChecks(
            Array.isArray(checksData) ? checksData : checksData.results || []
          );
        } else {
          setCustomerChecks([]);
        }

        const paymentsResponse = await fetch(
          `${API_BASE_URL}/financial/central/customers/${customerId}/payments/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (paymentsResponse.ok) {
          const paymentsData = await parseResponse(paymentsResponse);
          setCustomerPayments(
            Array.isArray(paymentsData)
              ? paymentsData
              : paymentsData.results || []
          );
        } else {
          setCustomerPayments([]);
        }

        const invoicesResponse = await fetch(
          `${API_BASE_URL}/financial/central/customers/${customerId}/invoices/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (invoicesResponse.ok) {
          const invoicesData = await parseResponse(invoicesResponse);
          setCustomerInvoices(
            Array.isArray(invoicesData)
              ? invoicesData
              : invoicesData.results || []
          );
        } else {
          setCustomerInvoices([]);
        }

        const customerInfo = customers.find((c) => c.id === customerId);
        setCustomerDetail(customerInfo || null);
      } catch (err) {
        setDetailError(err.message || "خطا در دریافت اطلاعات مشتری");
        console.error("Fetch customer detail error:", err);
      } finally {
        setDetailLoading(false);
      }
    },
    [customers]
  );

  const fetchContractDetail = useCallback(async (contractId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("contract");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));
      setContractDetail(data);
    } catch (err) {
      setDetailError(err.message || "خطا در دریافت جزئیات قرارداد");
      console.error("Fetch contract detail error:", err);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const fetchShopDetail = useCallback(
    async (shopId) => {
      setDetailLoading(true);
      setDetailError("");
      setDetailSuccess("");
      setDetailType("shop");
      try {
        const token = getAccessToken();
        if (!token) throw new Error("توکن ورود پیدا نشد.");

        const shopInfo = shops.find((s) => s.id === shopId);
        setShopDetail(shopInfo || null);

        const txResponse = await fetch(
          `${API_BASE_URL}/financial/central/shops/${shopId}/transactions/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (txResponse.ok) {
          const txData = await parseResponse(txResponse);
          setShopTransactions(
            Array.isArray(txData) ? txData : txData.results || []
          );
        } else {
          setShopTransactions([]);
        }

        const bankResponse = await fetch(
          `${API_BASE_URL}/financial/central/shops/${shopId}/bank-accounts/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (bankResponse.ok) {
          const bankData = await parseResponse(bankResponse);
          setShopBankAccounts(
            Array.isArray(bankData) ? bankData : bankData.results || []
          );
        } else {
          setShopBankAccounts([]);
        }
      } catch (err) {
        setDetailError(err.message || "خطا در دریافت اطلاعات فروشگاه");
        console.error("Fetch shop detail error:", err);
      } finally {
        setDetailLoading(false);
      }
    },
    [shops]
  );

  // ============================================================
  //  Actions
  // ============================================================

  const handleApproveDelivery = async (deliveryId) => {
    if (!window.confirm("آیا از تأیید این تحویل اطمینان دارید؟")) return;
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/deliveries/${deliveryId}/approve/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("تحویل با موفقیت تأیید شد.");
      await fetchDeliveries();
      if (selectedDelivery) {
        await fetchDeliveryDetail(deliveryId);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در تأیید تحویل");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectDelivery = async (deliveryId) => {
    if (!rejectReason.trim()) {
      setDetailError("لطفاً دلیل رد را وارد کنید.");
      return;
    }
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/deliveries/${deliveryId}/reject/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reason: rejectReason.trim() }),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("تحویل با موفقیت رد شد.");
      setShowRejectModal(false);
      setRejectReason("");
      await fetchDeliveries();
      if (selectedDelivery) {
        await fetchDeliveryDetail(deliveryId);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در رد تحویل");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSettleInvoice = async (invoiceId) => {
    if (!selectedBankAccountId) {
      setDetailError("لطفاً یک حساب بانکی انتخاب کنید.");
      return;
    }
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/shop-invoices/${invoiceId}/settle/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bank_account_id: selectedBankAccountId,
            tracking_number: trackingNumber.trim() || undefined,
            description: settleDescription.trim() || undefined,
          }),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess(
        `تسویه با موفقیت انجام شد. مبلغ: ${formatMoney(data.amount)}`
      );
      setShowSettleModal(false);
      setTrackingNumber("");
      setSettleDescription("");
      await fetchInvoices();
      if (selectedInvoice) {
        await fetchInvoiceDetail(invoiceId);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در انجام تسویه");
    } finally {
      setSubmitting(false);
    }
  };

  // --- Contract Actions ---

  const handleApproveContract = async (customerId) => {
    if (!customerId) {
      setDetailError("شناسه مشتری برای تأیید قرارداد مشخص نیست.");
      return;
    }
    if (!window.confirm("آیا از تأیید این قرارداد اطمینان دارید؟")) return;
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/approve/${customerId}/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("قرارداد با موفقیت تأیید شد.");
      await fetchContracts();
      if (selectedContract) {
        await fetchContractDetail(selectedContract.id);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در تأیید قرارداد");
    } finally {
      setSubmitting(false);
    }
  };

  const handleIssueContract = async (customerId) => {
    if (!customerId) {
      setDetailError("شناسه مشتری برای صدور قرارداد مشخص نیست.");
      return;
    }
    if (!window.confirm("آیا از صدور این قرارداد اطمینان دارید؟")) return;
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/issue/${customerId}/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("قرارداد با موفقیت صادر شد.");
      await fetchContracts();
      if (selectedContract) {
        await fetchContractDetail(selectedContract.id);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در صدور قرارداد");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelContract = async (contractId, reason) => {
    if (!reason.trim()) {
      setDetailError("لطفاً دلیل لغو قرارداد را وارد کنید.");
      return;
    }
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/cancel/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reason: reason.trim() }),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("قرارداد با موفقیت لغو شد.");
      setShowCancelReasonModal(false);
      setCancelReason("");
      setContractToCancel(null);
      await fetchContracts();
      if (selectedContract) {
        await fetchContractDetail(contractId);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در لغو قرارداد");
    } finally {
      setSubmitting(false);
    }
  };

  // NEW: Reactivate a cancelled contract
  const handleReactivateContract = async (contractId) => {
    if (!window.confirm("آیا از فعال‌سازی مجدد این قرارداد اطمینان دارید؟"))
      return;
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/reactivate/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("قرارداد با موفقیت فعال‌سازی مجدد شد.");
      await fetchContracts();
      if (selectedContract) {
        await fetchContractDetail(contractId);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در فعال‌سازی مجدد قرارداد");
    } finally {
      setSubmitting(false);
    }
  };

  // NEW: Toggle activation (activate/deactivate) for a contract
  const handleToggleActivation = async (contractId) => {
    const currentContract = selectedContract || contractDetail;
    if (!currentContract) {
      setDetailError("اطلاعات قرارداد یافت نشد.");
      return;
    }

    const newActiveState = !currentContract.is_active;
    const message = newActiveState
      ? "آیا از فعال‌سازی این قرارداد اطمینان دارید؟"
      : "آیا از غیرفعال‌سازی این قرارداد اطمینان دارید؟";

    if (!window.confirm(message)) return;

    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/activation/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ is_active: newActiveState }),
        }
      );

      const data = await parseResponse(response);
      if (!response.ok) {
        throw new Error(extractBackendError(data));
      }

      setDetailSuccess(
        `وضعیت فعال‌سازی قرارداد با موفقیت به ${
          newActiveState ? "فعال" : "غیرفعال"
        } تغییر کرد.`
      );

      // 1. به‌روزرسانی لیست قراردادها در state
      setContracts((prevContracts) =>
        prevContracts.map((contract) =>
          contract.id === contractId
            ? { ...contract, is_active: newActiveState }
            : contract
        )
      );

      // 2. اگر جزئیات قرارداد باز است، آن را نیز به‌روز کنیم
      if (selectedContract) {
        setSelectedContract((prev) => ({
          ...prev,
          is_active: newActiveState,
        }));
      }
      if (contractDetail) {
        setContractDetail((prev) => ({
          ...prev,
          is_active: newActiveState,
        }));
      }
    } catch (err) {
      setDetailError(err.message || "خطا در تغییر وضعیت فعال‌سازی قرارداد");
      console.error("Toggle activation error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Shop approve
  const handleApproveShop = async (shopId) => {
    if (!window.confirm("آیا از تأیید این فروشگاه اطمینان دارید؟")) return;
    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/central/shops/${shopId}/approve/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess("فروشگاه با موفقیت تأیید شد.");
      await fetchShops();
      if (selectedShop) {
        await fetchShopDetail(shopId);
      }
    } catch (err) {
      setDetailError(err.message || "خطا در تأیید فروشگاه");
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================
  //  PDF functions
  // ============================================================

  const fetchContractPdf = async (contractId) => {
    setPdfLoading(true);
    setDetailError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/pdf/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) {
        const data = await parseResponse(response);
        throw new Error(extractBackendError(data));
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setPdfBlobUrl(url);
      setShowPdfPreview(true);
    } catch (err) {
      setDetailError(err.message || "خطا در دریافت PDF قرارداد");
      console.error("Fetch PDF error:", err);
    } finally {
      setPdfLoading(false);
    }
  };

  const downloadContractPdf = async (contractId) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/pdf/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) {
        const data = await parseResponse(response);
        throw new Error(extractBackendError(data));
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `قرارداد-${contractId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setDetailError(err.message || "خطا در دانلود PDF قرارداد");
      console.error("Download PDF error:", err);
    }
  };

  // Direct print PDF (opens in new window and triggers print)
  const printContractPdf = async (contractId) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/central/contracts/${contractId}/pdf/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) {
        const data = await parseResponse(response);
        throw new Error(extractBackendError(data));
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      } else {
        setDetailError(
          "پنجره پرینت باز نشد. لطفاً تنظیمات مرورگر خود را بررسی کنید."
        );
      }
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setDetailError(err.message || "خطا در چاپ PDF قرارداد");
      console.error("Print PDF error:", err);
    }
  };

  // Print from preview modal (already opened)
  const printPdf = () => {
    if (pdfBlobUrl) {
      const printWindow = window.open(pdfBlobUrl, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      } else {
        setDetailError(
          "پنجره پرینت باز نشد. لطفاً تنظیمات مرورگر خود را بررسی کنید."
        );
      }
    }
  };

  // ============================================================
  //  Open detail functions
  // ============================================================

  const openDeliveryDetail = (delivery) => {
    setSelectedDelivery(delivery);
    setSelectedInvoice(null);
    setSelectedCustomer(null);
    setSelectedContract(null);
    setSelectedShop(null);
    setDeliveryDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setShowRejectModal(false);
    setRejectReason("");
    fetchDeliveryDetail(delivery.id);
  };

  const closeDeliveryDetail = () => {
    setSelectedDelivery(null);
    setDeliveryDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setShowRejectModal(false);
    setRejectReason("");
    setDetailType(null);
  };

  const openInvoiceDetail = (invoice) => {
    setSelectedInvoice(invoice);
    setSelectedDelivery(null);
    setSelectedCustomer(null);
    setSelectedContract(null);
    setSelectedShop(null);
    setInvoiceDetail(null);
    setBankAccounts([]);
    setSelectedBankAccountId(null);
    setDetailError("");
    setDetailSuccess("");
    setShowSettleModal(false);
    setTrackingNumber("");
    setSettleDescription("");
    fetchInvoiceDetail(invoice.id);
  };

  const closeInvoiceDetail = () => {
    setSelectedInvoice(null);
    setInvoiceDetail(null);
    setBankAccounts([]);
    setSelectedBankAccountId(null);
    setDetailError("");
    setDetailSuccess("");
    setShowSettleModal(false);
    setTrackingNumber("");
    setSettleDescription("");
    setDetailType(null);
  };

  const openCustomerDetail = (customer) => {
    setSelectedCustomer(customer);
    setSelectedDelivery(null);
    setSelectedInvoice(null);
    setSelectedContract(null);
    setSelectedShop(null);
    setCustomerDetail(null);
    setCustomerSales([]);
    setCustomerInstallments([]);
    setCustomerChecks([]);
    setCustomerPayments([]);
    setCustomerInvoices([]);
    setCustomerFinancialProfile(null);
    setDetailError("");
    setDetailSuccess("");
    fetchCustomerDetail(customer.id);
  };

  const closeCustomerDetail = () => {
    setSelectedCustomer(null);
    setCustomerDetail(null);
    setCustomerSales([]);
    setCustomerInstallments([]);
    setCustomerChecks([]);
    setCustomerPayments([]);
    setCustomerInvoices([]);
    setCustomerFinancialProfile(null);
    setDetailError("");
    setDetailSuccess("");
    setDetailType(null);
  };

  const openContractDetail = (contract) => {
    setSelectedContract(contract);
    setSelectedDelivery(null);
    setSelectedInvoice(null);
    setSelectedCustomer(null);
    setSelectedShop(null);
    setContractDetail(null);
    setDetailError("");
    setDetailSuccess("");
    fetchContractDetail(contract.id);
  };

  const closeContractDetail = () => {
    setSelectedContract(null);
    setContractDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setDetailType(null);
    setShowPdfPreview(false);
    if (pdfBlobUrl) {
      URL.revokeObjectURL(pdfBlobUrl);
      setPdfBlobUrl(null);
    }
  };

  const openShopDetail = (shop) => {
    setSelectedShop(shop);
    setSelectedDelivery(null);
    setSelectedInvoice(null);
    setSelectedCustomer(null);
    setSelectedContract(null);
    setShopDetail(null);
    setShopTransactions([]);
    setShopBankAccounts([]);
    setDetailError("");
    setDetailSuccess("");
    fetchShopDetail(shop.id);
  };

  const closeShopDetail = () => {
    setSelectedShop(null);
    setShopDetail(null);
    setShopTransactions([]);
    setShopBankAccounts([]);
    setDetailError("");
    setDetailSuccess("");
    setDetailType(null);
  };

  // ============================================================
  //  Filtering and search
  // ============================================================

  const filteredDeliveries = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return deliveries.filter((d) => {
      const shopName = shopMap[d.shop_id] || d.shop_name || "";
      const customerName = customerMap[d.customer_id] || d.customer_name || "";
      const matchSearch =
        shopName.toLowerCase().includes(search) ||
        customerName.toLowerCase().includes(search) ||
        String(d.sale_id || "").includes(search);
      const matchStatus = filterStatus === "all" || d.status === filterStatus;
      const matchShop =
        filterShop === "all" || String(d.shop_id) === filterShop;
      return matchSearch && matchStatus && matchShop;
    });
  }, [deliveries, searchQuery, filterStatus, filterShop, shopMap, customerMap]);

  const filteredInvoices = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return invoices.filter((inv) => {
      const shopName = shopMap[inv.shop] || inv.shop_name || "";
      const customerName = customerMap[inv.customer] || inv.customer_name || "";
      const matchSearch =
        shopName.toLowerCase().includes(search) ||
        customerName.toLowerCase().includes(search) ||
        (inv.invoice_number?.toLowerCase() || "").includes(search);
      const matchStatus =
        filterStatus === "all" || inv.settlement_status === filterStatus;
      const matchShop = filterShop === "all" || String(inv.shop) === filterShop;
      return matchSearch && matchStatus && matchShop;
    });
  }, [invoices, searchQuery, filterStatus, filterShop, shopMap, customerMap]);

  const filteredCustomers = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return customers.filter((c) => {
      const matchSearch =
        (c.full_name?.toLowerCase() || c.name?.toLowerCase() || "").includes(
          search
        ) ||
        (c.national_id?.toLowerCase() || "").includes(search) ||
        (
          c.mobile?.toLowerCase() ||
          c.mobile_number?.toLowerCase() ||
          ""
        ).includes(search);
      return matchSearch;
    });
  }, [customers, searchQuery]);

  const filteredContracts = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return contracts.filter((c) => {
      const shopName = shopMap[c.shop] || c.shop_name || "";
      const customerName = customerMap[c.customer] || c.customer_name || "";
      const matchSearch =
        shopName.toLowerCase().includes(search) ||
        customerName.toLowerCase().includes(search) ||
        (c.contract_number?.toLowerCase() || "").includes(search) ||
        String(c.id).includes(search);
      const matchStatus = filterStatus === "all" || c.status === filterStatus;
      const matchShop = filterShop === "all" || String(c.shop) === filterShop;
      return matchSearch && matchStatus && matchShop;
    });
  }, [contracts, searchQuery, filterStatus, filterShop, shopMap, customerMap]);

  const filteredShops = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return shops.filter((s) => {
      const matchSearch =
        (s.name?.toLowerCase() || s.shop_name?.toLowerCase() || "").includes(
          search
        ) ||
        (s.owner_name?.toLowerCase() || "").includes(search) ||
        (s.phone?.toLowerCase() || "").includes(search) ||
        (s.address?.toLowerCase() || "").includes(search);
      return matchSearch;
    });
  }, [shops, searchQuery]);

  // ============================================================
  //  Tab definitions
  // ============================================================

  const tabs = [
    { id: "deliveries", label: "تحویل‌ها", icon: Truck },
    { id: "invoices", label: "فاکتورها و تسویه", icon: FileText },
    { id: "customers", label: "مشتریان", icon: Users },
    { id: "contracts", label: "قراردادها", icon: FileSignature },
    { id: "shops", label: "فروشگاه‌ها", icon: Store },
  ];

  // ============================================================
  //  Render tab content (only contracts tab and modals changed)
  // ============================================================

  // --- Deliveries tab ---
  const renderDeliveriesTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">فروشگاه</th>
            <th className="pb-3 font-semibold">مشتری</th>
            <th className="pb-3 font-semibold">مبلغ</th>
            <th className="pb-3 font-semibold">تاریخ تحویل</th>
            <th className="pb-3 font-semibold">وضعیت</th>
            <th className="pb-3 font-semibold text-left">عملیات</th>
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isLight ? "divide-slate-900/5" : "divide-white/5"
          } text-sm`}
        >
          {loading ? (
            <tr>
              <td colSpan={6} className="py-8 text-center">
                <Loader2 size={24} className="animate-spin mx-auto" />
              </td>
            </tr>
          ) : filteredDeliveries.length === 0 ? (
            <tr>
              <td colSpan={6} className={`py-8 text-center ${textTertiary}`}>
                هیچ درخواست تحویلی یافت نشد.
              </td>
            </tr>
          ) : (
            filteredDeliveries.map((delivery) => (
              <tr
                key={delivery.id}
                className={`${hoverRow} transition-colors cursor-pointer`}
                onClick={() => openDeliveryDetail(delivery)}
              >
                <td className="py-4">
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(
                      shopMap[delivery.shop_id] || delivery.shop_name
                    )}
                  </div>
                </td>
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(
                      customerMap[delivery.customer_id] ||
                        delivery.customer_name
                    )}
                  </div>
                </td>
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(delivery.sale_amount)}
                </td>
                <td className={`${textTertiary} text-xs`}>
                  {delivery.delivered_at
                    ? formatDate(delivery.delivered_at)
                    : "—"}
                </td>
                <td>
                  <DeliveryStatusBadge status={delivery.status} />
                </td>
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  {delivery.status === "PENDING" && (
                    <>
                      <button
                        onClick={() => handleApproveDelivery(delivery.id)}
                        disabled={submitting}
                        className="text-xs bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50 ml-2"
                      >
                        <Check size={14} className="inline ml-0.5" /> تأیید
                      </button>
                      <button
                        onClick={() => {
                          setSelectedDelivery(delivery);
                          setShowRejectModal(true);
                          setRejectReason("");
                        }}
                        disabled={submitting}
                        className="text-xs bg-rose-500/15 text-rose-600 hover:bg-rose-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                      >
                        <ThumbsDown size={14} className="inline ml-0.5" /> رد
                      </button>
                    </>
                  )}
                  {delivery.status === "APPROVED" && (
                    <span className="text-xs text-emerald-500 font-semibold">
                      ✓ تأیید شده
                    </span>
                  )}
                  {delivery.status === "REJECTED" && (
                    <span className="text-xs text-rose-500 font-semibold">
                      ✗ رد شده
                    </span>
                  )}
                  {delivery.status === "CANCELLED" && (
                    <span className="text-xs text-slate-500 font-semibold">
                      لغو شده
                    </span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // --- Invoices tab ---
  const renderInvoicesTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">شماره فاکتور</th>
            <th className="pb-3 font-semibold">فروشگاه</th>
            <th className="pb-3 font-semibold">مشتری</th>
            <th className="pb-3 font-semibold">مبلغ کل</th>
            <th className="pb-3 font-semibold">تسویه شده</th>
            <th className="pb-3 font-semibold">باقی‌مانده</th>
            <th className="pb-3 font-semibold">وضعیت تسویه</th>
            <th className="pb-3 font-semibold text-left">عملیات</th>
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isLight ? "divide-slate-900/5" : "divide-white/5"
          } text-sm`}
        >
          {loading ? (
            <tr>
              <td colSpan={8} className="py-8 text-center">
                <Loader2 size={24} className="animate-spin mx-auto" />
              </td>
            </tr>
          ) : filteredInvoices.length === 0 ? (
            <tr>
              <td colSpan={8} className={`py-8 text-center ${textTertiary}`}>
                هیچ فاکتوری یافت نشد.
              </td>
            </tr>
          ) : (
            filteredInvoices.map((invoice) => (
              <tr
                key={invoice.id}
                className={`${hoverRow} transition-colors cursor-pointer`}
                onClick={() => openInvoiceDetail(invoice)}
              >
                <td className="py-4">
                  <span className={`font-bold ${textPrimary} font-english`}>
                    {invoice.invoice_number || `#${invoice.id}`}
                  </span>
                </td>
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(shopMap[invoice.shop] || invoice.shop_name)}
                  </div>
                </td>
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(
                      customerMap[invoice.customer] || invoice.customer_name
                    )}
                  </div>
                </td>
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(invoice.total_amount)}
                </td>
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(invoice.paid_amount || 0)}
                </td>
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(
                    invoice.remaining_amount || invoice.total_amount || 0
                  )}
                </td>
                <td>
                  <SettlementStatusBadge
                    status={invoice.settlement_status || "UNPAID"}
                  />
                </td>
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  {invoice.settlement_status !== "PAID" &&
                    invoice.status !== "CANCELLED" &&
                    invoice.status !== "REFUNDED" && (
                      <button
                        onClick={() => {
                          setSelectedInvoice(invoice);
                          setShowSettleModal(true);
                          setTrackingNumber("");
                          setSettleDescription("");
                          fetchInvoiceDetail(invoice.id);
                        }}
                        className="text-xs bg-indigo-500/15 text-indigo-600 hover:bg-indigo-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        <Banknote size={14} className="inline ml-0.5" /> تسویه
                      </button>
                    )}
                  {invoice.settlement_status === "PAID" && (
                    <span className="text-xs text-emerald-500 font-semibold">
                      ✓ تسویه کامل
                    </span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // --- Customers tab ---
  const renderCustomersTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">نام مشتری</th>
            <th className="pb-3 font-semibold">کد ملی</th>
            <th className="pb-3 font-semibold">موبایل</th>
            <th className="pb-3 font-semibold">تأیید هویت</th>
            <th className="pb-3 font-semibold text-left">عملیات</th>
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isLight ? "divide-slate-900/5" : "divide-white/5"
          } text-sm`}
        >
          {loading ? (
            <tr>
              <td colSpan={5} className="py-8 text-center">
                <Loader2 size={24} className="animate-spin mx-auto" />
              </td>
            </tr>
          ) : filteredCustomers.length === 0 ? (
            <tr>
              <td colSpan={5} className={`py-8 text-center ${textTertiary}`}>
                هیچ مشتری یافت نشد.
              </td>
            </tr>
          ) : (
            filteredCustomers.map((customer) => (
              <tr
                key={customer.id}
                className={`${hoverRow} transition-colors cursor-pointer`}
                onClick={() => openCustomerDetail(customer)}
              >
                <td className="py-4">
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(customer.full_name || customer.name)}
                  </div>
                </td>
                <td className={`${textSecondary} text-xs font-english`}>
                  {customer.national_id || "—"}
                </td>
                <td className={`${textSecondary} text-xs font-english`}>
                  {customer.mobile || customer.mobile_number || "—"}
                </td>
                <td>
                  <IdentityStatusBadge
                    verified={customer.identity_verified === true}
                  />
                </td>
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => openCustomerDetail(customer)}
                    className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold"
                  >
                    <Eye size={14} className="inline ml-0.5" /> مشاهده پروفایل
                    مالی
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // --- Contracts tab (with new print button) ---
  const renderContractsTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">شماره قرارداد</th>
            <th className="pb-3 font-semibold">فروشگاه</th>
            <th className="pb-3 font-semibold">مشتری</th>
            <th className="pb-3 font-semibold">مبلغ</th>
            <th className="pb-3 font-semibold">تاریخ ایجاد قرارداد</th>
            <th className="pb-3 font-semibold">تاریخ صدور قرارداد</th>
            <th className="pb-3 font-semibold">وضعیت</th>
            <th className="pb-3 font-semibold">فعال</th>
            <th className="pb-3 font-semibold text-left">عملیات</th>
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isLight ? "divide-slate-900/5" : "divide-white/5"
          } text-sm`}
        >
          {loading ? (
            <tr>
              <td colSpan={8} className="py-8 text-center">
                {" "}
                {/* ← colSpan=8 */}
                <Loader2 size={24} className="animate-spin mx-auto" />
              </td>
            </tr>
          ) : filteredContracts.length === 0 ? (
            <tr>
              <td colSpan={8} className={`py-8 text-center ${textTertiary}`}>
                {" "}
                {/* ← colSpan=8 */}
                هیچ قراردادی یافت نشد.
              </td>
            </tr>
          ) : (
            filteredContracts.map((contract) => (
              <tr
                key={contract.id}
                className={`${hoverRow} transition-colors cursor-pointer`}
                onClick={() => openContractDetail(contract)}
              >
                {/* ستون ۱: شماره قرارداد */}
                <td className="py-4">
                  <span className={`font-bold ${textPrimary} font-english`}>
                    {contract.contract_number || "---" || `#${contract.id}`}
                  </span>
                </td>
                {/* ستون ۲: فروشگاه */}
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(
                      contract.shop?.name ||
                        shopMap[contract.shop] ||
                        contract.shop_name
                    )}
                  </div>
                </td>
                {/* ستون ۳: مشتری */}
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(
                      contract.customer?.full_name ||
                        (typeof contract.customer === "number"
                          ? customerMap[contract.customer]
                          : null) ||
                        contract.customer_name
                    )}
                  </div>
                </td>
                {/* ستون ۴: مبلغ */}
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(contract.total_amount)}
                </td>
                {/* ستون ۵: تاریخ ایجاد قرارداد */}
                <td className={`${textTertiary} text-xs`}>
                  {contract.created_at ? formatDate(contract.created_at) : "—"}
                </td>
                {/* ستون ۵: تاریخ صدور قرارداد */}
                <td className={`${textTertiary} text-xs`}>
                  {contract.issued_at ? formatDate(contract.issued_at) : "—"}
                </td>
                {/* ستون ۶: وضعیت */}
                <td>
                  <ContractStatusBadge status={contract.status} />
                </td>
                {/* ستون ۷: فعال/غیرفعال (نمایش) */}
                <td>
                  {contract.is_active !== undefined ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        contract.is_active
                          ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/20"
                          : "bg-rose-500/15 text-rose-600 border-rose-500/20"
                      }`}
                    >
                      {contract.is_active ? "فعال" : "غیرفعال"}
                    </span>
                  ) : (
                    <span className="text-slate-500 text-xs">—</span>
                  )}
                </td>
                {/* ستون ۸: عملیات (شامل دکمه‌ها) */}
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* دکمه جزئیات */}
                  <button
                    onClick={() => openContractDetail(contract)}
                    className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold ml-2"
                  >
                    <Eye size={14} className="inline ml-0.5" /> جزئیات
                  </button>
                  {/* دکمه‌های چاپ و PDF (فقط در وضعیت ISSUED) */}
                  {contract.status === "ISSUED" && (
                    <>
                      <button
                        onClick={() => printContractPdf(contract.id)}
                        className="text-xs bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer ml-1"
                      >
                        <Printer size={14} className="inline ml-0.5" /> چاپ
                      </button>
                      <button
                        onClick={() => fetchContractPdf(contract.id)}
                        className="text-xs bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                      >
                        <Printer size={14} className="inline ml-0.5" /> PDF
                      </button>
                    </>
                  )}
                  {/* دکمه تغییر وضعیت فعال‌سازی (جدید) */}
                  <button
                    onClick={() => handleToggleActivation(contract.id)}
                    disabled={submitting}
                    className="text-xs bg-purple-500/15 text-purple-600 hover:bg-purple-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50 ml-1"
                  >
                    {contract.is_active ? (
                      <PowerOff size={14} className="inline ml-0.5" />
                    ) : (
                      <Power size={14} className="inline ml-0.5" />
                    )}
                    {contract.is_active ? "غیرفعال" : "فعال"}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // --- Shops tab ---
  const renderShopsTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">نام فروشگاه</th>
            <th className="pb-3 font-semibold">مالک</th>
            <th className="pb-3 font-semibold">تلفن</th>
            <th className="pb-3 font-semibold">وضعیت</th>
            <th className="pb-3 font-semibold text-left">عملیات</th>
          </tr>
        </thead>
        <tbody
          className={`divide-y ${
            isLight ? "divide-slate-900/5" : "divide-white/5"
          } text-sm`}
        >
          {loading ? (
            <tr>
              <td colSpan={5} className="py-8 text-center">
                <Loader2 size={24} className="animate-spin mx-auto" />
              </td>
            </tr>
          ) : filteredShops.length === 0 ? (
            <tr>
              <td colSpan={5} className={`py-8 text-center ${textTertiary}`}>
                هیچ فروشگاهی یافت نشد.
              </td>
            </tr>
          ) : (
            filteredShops.map((shop) => (
              <tr
                key={shop.id}
                className={`${hoverRow} transition-colors cursor-pointer`}
                onClick={() => openShopDetail(shop)}
              >
                <td className="py-4">
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(shop.name || shop.shop_name)}
                  </div>
                </td>
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(shop.owner_name)}
                  </div>
                </td>
                <td className={`${textSecondary} text-xs font-english`}>
                  {shop.phone || "—"}
                </td>
                <td>
                  <ShopStatusBadge status={shop.status || "PENDING"} />
                </td>
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => openShopDetail(shop)}
                    className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold ml-2"
                  >
                    <Eye size={14} className="inline ml-0.5" /> جزئیات
                  </button>
                  {shop.status === "PENDING" && (
                    <button
                      onClick={() => handleApproveShop(shop.id)}
                      disabled={submitting}
                      className="text-xs bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Check size={14} className="inline ml-0.5" /> تأیید
                    </button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ============================================================
  //  Detail Modals (only Contract modal is changed, others unchanged)
  // ============================================================

  const renderDeliveryDetailModal = () => {
    if (!selectedDelivery || detailType !== "delivery") return null;
    const data = deliveryDetail || selectedDelivery;
    const isPending = data.status === "PENDING";

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                <Truck size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  جزئیات تحویل
                </h3>
                <p className="text-xs text-slate-500">
                  فروشگاه:{" "}
                  {displayValue(shopMap[data.shop_id] || data.shop_name)} |
                  مشتری:{" "}
                  {displayValue(
                    customerMap[data.customer_id] || data.customer_name
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={closeDeliveryDetail}
              className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {detailLoading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <Loader2 size={32} className="animate-spin mx-auto mb-4" />
                در حال بارگذاری اطلاعات...
              </div>
            ) : (
              <>
                {detailError && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{detailError}</span>
                    <button
                      onClick={() => setDetailError("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                {detailSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                    <CheckCircle size={16} />
                    {detailSuccess}
                    <button
                      onClick={() => setDetailSuccess("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Building size={16} className="text-indigo-600" />
                      اطلاعات فروش
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">شماره فروش:</span>
                        <span className="text-slate-900 font-english">
                          #{data.sale_id}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">فروشگاه:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(
                            shopMap[data.shop_id] || data.shop_name
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مشتری:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(
                            customerMap[data.customer_id] || data.customer_name
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مبلغ:</span>
                        <span className="text-slate-900 font-bold font-english">
                          {formatMoney(data.sale_amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Clock size={16} className="text-indigo-600" />
                      اطلاعات تحویل
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">وضعیت:</span>
                        <DeliveryStatusBadge status={data.status} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ تحویل:</span>
                        <span className="text-slate-900">
                          {data.delivered_at
                            ? formatDateTime(data.delivered_at)
                            : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ ثبت:</span>
                        <span className="text-slate-900">
                          {data.created_at
                            ? formatDateTime(data.created_at)
                            : "—"}
                        </span>
                      </div>
                      {data.reviewed_at && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">تاریخ بررسی:</span>
                          <span className="text-slate-900">
                            {formatDateTime(data.reviewed_at)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {data.description && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      توضیحات
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-sm text-slate-700">
                      {data.description}
                    </div>
                  </div>
                )}
                {data.rejection_reason && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-rose-600">دلیل رد</h4>
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-sm text-rose-700">
                      {data.rejection_reason}
                    </div>
                  </div>
                )}
                {isPending && (
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                    <button
                      onClick={() => handleApproveDelivery(data.id)}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Check size={18} />
                      تأیید تحویل
                    </button>
                    <button
                      onClick={() => {
                        setShowRejectModal(true);
                        setRejectReason("");
                      }}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <ThumbsDown size={18} />
                      رد تحویل
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end">
            <button
              onClick={closeDeliveryDetail}
              className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderRejectModal = () => {
    if (!showRejectModal || !selectedDelivery) return null;
    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-slate-900 mb-2">رد تحویل</h3>
          <p className="text-sm text-slate-600 mb-4">
            لطفاً دلیل رد کردن این تحویل را وارد کنید.
          </p>
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="دلیل رد..."
            className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 resize-none h-24"
          />
          <div className="flex gap-3 mt-4 justify-end">
            <button
              onClick={() => {
                setShowRejectModal(false);
                setRejectReason("");
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
            >
              انصراف
            </button>
            <button
              onClick={() => handleRejectDelivery(selectedDelivery.id)}
              disabled={submitting || !rejectReason.trim()}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-rose-500 hover:bg-rose-600 disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin inline" />
              ) : (
                "تأیید رد"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderInvoiceDetailModal = () => {
    if (!selectedInvoice || detailType !== "invoice") return null;
    const data = invoiceDetail || selectedInvoice;
    const isSettled = data.settlement_status === "PAID";
    const isSettleable =
      data.settlement_status !== "PAID" &&
      data.status !== "CANCELLED" &&
      data.status !== "REFUNDED";

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                <FileText size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {data.invoice_number || `فاکتور #${data.id}`}
                </h3>
                <p className="text-xs text-slate-500">
                  فروشگاه: {displayValue(shopMap[data.shop] || data.shop_name)}{" "}
                  | مشتری:{" "}
                  {displayValue(
                    customerMap[data.customer] || data.customer_name
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={closeInvoiceDetail}
              className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {detailLoading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <Loader2 size={32} className="animate-spin mx-auto mb-4" />
                در حال بارگذاری اطلاعات...
              </div>
            ) : (
              <>
                {detailError && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{detailError}</span>
                    <button
                      onClick={() => setDetailError("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                {detailSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                    <CheckCircle size={16} />
                    {detailSuccess}
                    <button
                      onClick={() => setDetailSuccess("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">مبلغ کل</p>
                    <p className="text-lg font-bold text-slate-900 font-english">
                      {formatMoney(data.total_amount)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">تسویه شده</p>
                    <p className="text-lg font-bold text-emerald-600 font-english">
                      {formatMoney(data.paid_amount || 0)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">باقی‌مانده</p>
                    <p className="text-lg font-bold text-amber-600 font-english">
                      {formatMoney(
                        data.remaining_amount || data.total_amount || 0
                      )}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">وضعیت تسویه</p>
                    <SettlementStatusBadge
                      status={data.settlement_status || "UNPAID"}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileText size={16} className="text-indigo-600" />
                      مشخصات فاکتور
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">شماره فاکتور:</span>
                        <span className="text-slate-900 font-english">
                          {data.invoice_number || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">وضعیت فاکتور:</span>
                        <InvoiceStatusBadge status={data.status} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ صدور:</span>
                        <span className="text-slate-900">
                          {formatDate(data.issued_at)}
                        </span>
                      </div>
                      {data.paid_at && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">تاریخ پرداخت:</span>
                          <span className="text-slate-900">
                            {formatDate(data.paid_at)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Building size={16} className="text-indigo-600" />
                      اطلاعات فروشگاه و مشتری
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">فروشگاه:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(shopMap[data.shop] || data.shop_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مشتری:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(
                            customerMap[data.customer] || data.customer_name
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">شناسه مشتری:</span>
                        <span className="text-slate-900 font-english">
                          {displayValue(
                            data.customer?.full_name ||
                              customerMap[data.customer] ||
                              data.customer_name
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                {data.transactions && data.transactions.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <History size={16} className="text-indigo-600" />
                      تاریخچه تسویه
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">تاریخ</th>
                            <th className="p-3 text-slate-600">مبلغ</th>
                            <th className="p-3 text-slate-600">شماره پیگیری</th>
                            <th className="p-3 text-slate-600">توضیحات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {data.transactions.map((tx) => (
                            <tr key={tx.id} className="hover:bg-slate-50/50">
                              <td className="p-3 text-slate-700">
                                {formatDateTime(tx.transaction_date)}
                              </td>
                              <td className="p-3 text-slate-700 font-english font-bold">
                                {formatMoney(tx.amount)}
                              </td>
                              <td className="p-3 text-slate-600 font-english">
                                {tx.tracking_number || "—"}
                              </td>
                              <td className="p-3 text-slate-600">
                                {tx.description || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {isSettleable && (
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                    <button
                      onClick={() => {
                        setShowSettleModal(true);
                        setTrackingNumber("");
                        setSettleDescription("");
                        fetchInvoiceDetail(data.id);
                      }}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Banknote size={18} />
                      تسویه فاکتور
                    </button>
                  </div>
                )}
                {isSettled && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-sm text-center">
                    ✓ این فاکتور به طور کامل تسویه شده است.
                  </div>
                )}
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end">
            <button
              onClick={closeInvoiceDetail}
              className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderSettleModal = () => {
    if (!showSettleModal || !selectedInvoice) return null;
    const data = invoiceDetail || selectedInvoice;
    const remaining = Number(data.remaining_amount || data.total_amount || 0);

    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900">تسویه فاکتور</h3>
            <button
              onClick={() => {
                setShowSettleModal(false);
                setTrackingNumber("");
                setSettleDescription("");
              }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">مبلغ باقی‌مانده:</span>
                <span className="font-bold text-amber-600 font-english">
                  {formatMoney(remaining)}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                تسویه به صورت کامل مبلغ باقی‌مانده انجام می‌شود.
              </p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                حساب بانکی مقصد
              </label>
              {bankAccounts.length === 0 ? (
                <div className="p-3 rounded-xl bg-amber-50 text-amber-700 text-sm border border-amber-200">
                  هیچ حساب بانکی فعالی برای این فروشگاه یافت نشد.
                </div>
              ) : (
                <div className="space-y-2">
                  {bankAccounts.map((acc) => (
                    <label
                      key={acc.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                        selectedBankAccountId === acc.id
                          ? "border-indigo-500 bg-indigo-50/50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="bankAccount"
                        value={acc.id}
                        checked={selectedBankAccountId === acc.id}
                        onChange={() => setSelectedBankAccountId(acc.id)}
                        className="mt-1"
                      />
                      <div className="flex-1 text-sm">
                        <div className="font-semibold text-slate-900">
                          {displayValue(acc.bank_name)}
                        </div>
                        <div className="text-slate-600 text-xs">
                          شماره حساب: {acc.account_number || "—"}
                        </div>
                        <div className="text-slate-500 text-xs">
                          IBAN: {acc.iban || "—"}
                        </div>
                        <div className="text-slate-500 text-xs">
                          دارنده حساب: {acc.account_holder || "—"}
                        </div>
                        {acc.is_default && (
                          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                            پیش‌فرض
                          </span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                شماره پیگیری (اختیاری)
              </label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="مثال: TRX-123456"
                className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                توضیحات (اختیاری)
              </label>
              <textarea
                value={settleDescription}
                onChange={(e) => setSettleDescription(e.target.value)}
                placeholder="توضیحات تسویه..."
                className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 resize-none h-20"
              />
            </div>
          </div>
          <div className="flex gap-3 mt-6 justify-end">
            <button
              onClick={() => {
                setShowSettleModal(false);
                setTrackingNumber("");
                setSettleDescription("");
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
            >
              انصراف
            </button>
            <button
              onClick={() => handleSettleInvoice(selectedInvoice.id)}
              disabled={
                submitting ||
                bankAccounts.length === 0 ||
                !selectedBankAccountId
              }
              className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin inline" />
              ) : (
                "تأیید تسویه"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomerDetailModal = () => {
    if (!selectedCustomer || detailType !== "customer") return null;
    const customer = selectedCustomer;
    const profile = customerFinancialProfile;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                <User size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {displayValue(customer.full_name || customer.name)}
                </h3>
                <p className="text-xs text-slate-500">
                  کد ملی: {customer.national_id || "—"} | موبایل:{" "}
                  {customer.mobile || customer.mobile_number || "—"}
                </p>
              </div>
            </div>
            <button
              onClick={closeCustomerDetail}
              className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <div className="px-6 py-4 bg-slate-50/50 border-b border-white/5 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">هویت:</span>
              <IdentityStatusBadge
                verified={customer.identity_verified === true}
              />
            </div>
            {profile && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">امتیاز اعتباری:</span>
                  <span className="font-bold text-indigo-600">
                    {profile.credit_score || "—"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">تعداد فروش:</span>
                  <span className="font-bold text-slate-900">
                    {customerSales.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">تعداد اقساط:</span>
                  <span className="font-bold text-slate-900">
                    {customerInstallments.length}
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {detailLoading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <Loader2 size={32} className="animate-spin mx-auto mb-4" />
                در حال بارگذاری اطلاعات...
              </div>
            ) : (
              <>
                {detailError && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{detailError}</span>
                    <button
                      onClick={() => setDetailError("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                {detailSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                    <CheckCircle size={16} />
                    {detailSuccess}
                    <button
                      onClick={() => setDetailSuccess("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <User size={16} className="text-indigo-600" />
                      اطلاعات شخصی
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">نام کامل:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(customer.full_name || customer.name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">کد ملی:</span>
                        <span className="text-slate-900 font-english">
                          {customer.national_id || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">موبایل:</span>
                        <span className="text-slate-900 font-english">
                          {customer.mobile || customer.mobile_number || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">ایمیل:</span>
                        <span className="text-slate-900">
                          {customer.email || "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Wallet size={16} className="text-indigo-600" />
                      اطلاعات مالی
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">امتیاز اعتباری:</span>
                        <span className="text-slate-900 font-bold">
                          {profile?.credit_score || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تأیید هویت:</span>
                        <IdentityStatusBadge
                          verified={customer.identity_verified === true}
                        />
                      </div>
                      {profile?.total_sales_amount && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">مجموع فروش:</span>
                          <span className="text-slate-900 font-bold font-english">
                            {formatMoney(profile.total_sales_amount)}
                          </span>
                        </div>
                      )}
                      {profile?.total_payments && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">
                            مجموع پرداخت‌ها:
                          </span>
                          <span className="text-slate-900 font-bold font-english">
                            {formatMoney(profile.total_payments)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {customerSales.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <TrendingUp size={16} className="text-indigo-600" />
                      فروش‌ها
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">شماره فروش</th>
                            <th className="p-3 text-slate-600">مبلغ کل</th>
                            <th className="p-3 text-slate-600">وضعیت</th>
                            <th className="p-3 text-slate-600">تاریخ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {customerSales.slice(0, 10).map((sale) => (
                            <tr key={sale.id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-700 font-english">
                                #{sale.id}
                              </td>
                              <td className="p-3 text-slate-700 font-english">
                                {formatMoney(sale.total_amount || sale.amount)}
                              </td>
                              <td className="p-3">
                                <SaleStatusBadge status={sale.status} />
                              </td>
                              <td className="p-3 text-slate-600">
                                {formatDate(sale.created_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {customerInstallments.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Calendar size={16} className="text-indigo-600" />
                      اقساط
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">شماره قسط</th>
                            <th className="p-3 text-slate-600">مبلغ</th>
                            <th className="p-3 text-slate-600">سررسید</th>
                            <th className="p-3 text-slate-600">وضعیت</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {customerInstallments.slice(0, 10).map((inst) => (
                            <tr key={inst.id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-700 font-english">
                                قسط {inst.month_number || inst.number || "—"}
                              </td>
                              <td className="p-3 text-slate-700 font-english">
                                {formatMoney(inst.amount)}
                              </td>
                              <td className="p-3 text-slate-600">
                                {formatDate(inst.due_date)}
                              </td>
                              <td className="p-3">
                                <InstallmentStatusBadge
                                  status={inst.is_paid ? "PAID" : "PENDING"}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {customerChecks.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <CreditCard size={16} className="text-indigo-600" />
                      چک‌ها
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">شماره چک</th>
                            <th className="p-3 text-slate-600">بانک</th>
                            <th className="p-3 text-slate-600">نوع</th>
                            <th className="p-3 text-slate-600">وضعیت</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {customerChecks.slice(0, 10).map((check) => (
                            <tr key={check.id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-english text-slate-700">
                                {check.check_number || "—"}
                              </td>
                              <td className="p-3 text-slate-700">
                                {check.bank_name || "—"}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    check.check_type === "GUARANTEE"
                                      ? "bg-purple-500/15 text-purple-600 border-purple-500/20"
                                      : "bg-blue-500/15 text-blue-600 border-blue-500/20"
                                  }`}
                                >
                                  {check.check_type === "GUARANTEE"
                                    ? "چک ضمانت"
                                    : "چک قسط"}
                                </span>
                              </td>
                              <td className="p-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    check.status === "APPROVED"
                                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/20"
                                      : check.status === "REJECTED"
                                      ? "bg-rose-500/15 text-rose-600 border-rose-500/20"
                                      : "bg-amber-500/15 text-amber-600 border-amber-500/20"
                                  }`}
                                >
                                  {check.status === "APPROVED"
                                    ? "تأیید شده"
                                    : check.status === "REJECTED"
                                    ? "رد شده"
                                    : "در انتظار"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {customerPayments.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <History size={16} className="text-indigo-600" />
                      تاریخچه پرداخت‌ها
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">مبلغ</th>
                            <th className="p-3 text-slate-600">روش پرداخت</th>
                            <th className="p-3 text-slate-600">وضعیت</th>
                            <th className="p-3 text-slate-600">تاریخ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {customerPayments.slice(0, 10).map((payment) => (
                            <tr
                              key={payment.id}
                              className="hover:bg-slate-50/50"
                            >
                              <td className="p-3 text-slate-700 font-english font-bold">
                                {formatMoney(payment.amount)}
                              </td>
                              <td className="p-3 text-slate-700">
                                {payment.payment_method || "—"}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    payment.status === "SUCCESS"
                                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/20"
                                      : payment.status === "FAILED"
                                      ? "bg-rose-500/15 text-rose-600 border-rose-500/20"
                                      : "bg-amber-500/15 text-amber-600 border-amber-500/20"
                                  }`}
                                >
                                  {payment.status === "SUCCESS"
                                    ? "موفق"
                                    : payment.status === "FAILED"
                                    ? "ناموفق"
                                    : "در انتظار"}
                                </span>
                              </td>
                              <td className="p-3 text-slate-600">
                                {formatDateTime(
                                  payment.paid_at || payment.created_at
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {customerInvoices.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileText size={16} className="text-indigo-600" />
                      فاکتورها
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">شماره فاکتور</th>
                            <th className="p-3 text-slate-600">مبلغ</th>
                            <th className="p-3 text-slate-600">وضعیت</th>
                            <th className="p-3 text-slate-600">تاریخ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {customerInvoices.slice(0, 10).map((inv) => (
                            <tr key={inv.id} className="hover:bg-slate-50/50">
                              <td className="p-3 font-bold text-slate-700 font-english">
                                {inv.invoice_number || `#${inv.id}`}
                              </td>
                              <td className="p-3 text-slate-700 font-english">
                                {formatMoney(inv.total_amount)}
                              </td>
                              <td className="p-3">
                                <InvoiceStatusBadge status={inv.status} />
                              </td>
                              <td className="p-3 text-slate-600">
                                {formatDate(inv.issued_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end">
            <button
              onClick={closeCustomerDetail}
              className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  //  Contract Detail Modal (with new buttons)
  // ============================================================

  const renderContractDetailModal = () => {
    if (!selectedContract || detailType !== "contract") return null;
    const data = contractDetail || selectedContract;
    const isDraft = data.status === "DRAFT";
    const isIssued = data.status === "ISSUED";
    const isApproved = data.status === "APPROVED";
    const isCancelled = data.status === "CANCELLED";
    const canApprove = isDraft || isIssued;
    const canIssue = isDraft || isApproved;
    const canCancel = !isCancelled && !isApproved;
    // activation status: if data.is_active exists, use it; else fallback to status check
    const isActive = data.is_active !== undefined ? data.is_active : isApproved;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                <FileSignature size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {data.contract_number || `قرارداد #${data.id}`}
                </h3>
                <p className="text-xs text-slate-500">
                  فروشگاه: {displayValue(shopMap[data.shop] || data.shop_name)}{" "}
                  | مشتری:{" "}
                  {displayValue(
                    customerMap[data.customer] || data.customer_name
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={closeContractDetail}
              className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {detailLoading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <Loader2 size={32} className="animate-spin mx-auto mb-4" />
                در حال بارگذاری اطلاعات...
              </div>
            ) : (
              <>
                {detailError && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{detailError}</span>
                    <button
                      onClick={() => setDetailError("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                {detailSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                    <CheckCircle size={16} />
                    {detailSuccess}
                    <button
                      onClick={() => setDetailSuccess("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">مبلغ کل</p>
                    <p className="text-lg font-bold text-slate-900 font-english">
                      {formatMoney(data.total_amount)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">تاریخ صدور</p>
                    <p className="text-sm font-bold text-slate-900">
                      {data.issued_at ? formatDate(data.issued_at) : "—"}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">وضعیت</p>
                    <ContractStatusBadge status={data.status} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileSignature size={16} className="text-indigo-600" />
                      مشخصات قرارداد
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">شماره قرارداد:</span>
                        <span className="text-slate-900 font-english">
                          {data.contract_number || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">وضعیت:</span>
                        <ContractStatusBadge status={data.status} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ صدور:</span>
                        <span className="text-slate-900">
                          {data.issued_at
                            ? formatDateTime(data.issued_at)
                            : "—"}
                        </span>
                      </div>
                      {data.approved_at && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">تاریخ تأیید:</span>
                          <span className="text-slate-900">
                            {formatDateTime(data.approved_at)}
                          </span>
                        </div>
                      )}
                      {data.cancelled_at && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">تاریخ لغو:</span>
                          <span className="text-slate-900">
                            {formatDateTime(data.cancelled_at)}
                          </span>
                        </div>
                      )}
                      {data.cancel_reason && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">دلیل لغو:</span>
                          <span className="text-slate-900">
                            {data.cancel_reason}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-600">فعال:</span>
                        <span className="text-slate-900">
                          {isActive ? "بله" : "خیر"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Building size={16} className="text-indigo-600" />
                      اطلاعات فروشگاه و مشتری
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">فروشگاه:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(shopMap[data.shop] || data.shop_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مشتری:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(
                            customerMap[data.customer] || data.customer_name
                          )}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">شناسه مشتری:</span>
                        <span className="text-slate-900 font-english">
                          {displayValue(
                            data.customer?.full_name ||
                              customerMap[data.customer] ||
                              data.customer_name
                          )}
                        </span>
                      </div>
                      {data.sale && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">شماره فروش:</span>
                          <span className="text-slate-900 font-english">
                            #{data.sale}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                {data.description && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      توضیحات
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-sm text-slate-700">
                      {data.description}
                    </div>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                  {isIssued && (
                    <>
                      <button
                        onClick={() => fetchContractPdf(data.id)}
                        disabled={pdfLoading}
                        className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                      >
                        <Eye size={16} /> پیش‌نمایش
                      </button>
                      <button
                        onClick={() => printContractPdf(data.id)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer"
                      >
                        <Printer size={16} /> چاپ مستقیم
                      </button>
                      <button
                        onClick={() => downloadContractPdf(data.id)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer"
                      >
                        <Download size={16} /> دانلود PDF
                      </button>
                    </>
                  )}
                  {canApprove && (
                    <button
                      onClick={() => handleApproveContract(data.customer.id)}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Check size={16} /> تأیید قرارداد
                    </button>
                  )}
                  {canIssue && (
                    <button
                      onClick={() => handleIssueContract(data.customer.id)}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <FileSignature size={16} /> صدور قرارداد
                    </button>
                  )}
                  {canCancel && (
                    <button
                      onClick={() => {
                        setContractToCancel(data.id);
                        setCancelReason("");
                        setShowCancelReasonModal(true);
                      }}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <X size={16} /> لغو قرارداد
                    </button>
                  )}
                  {isCancelled && (
                    <button
                      onClick={() => handleReactivateContract(data.id)}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw size={16} /> فعال‌سازی مجدد
                    </button>
                  )}
                  {(isApproved || isIssued) && (
                    <button
                      onClick={() => handleToggleActivation(data.id)}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {isActive ? <PowerOff size={16} /> : <Power size={16} />}
                      {isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
                    </button>
                  )}
                  {isApproved && (
                    <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-sm">
                      ✓ این قرارداد تأیید شده است.
                    </div>
                  )}
                  {isCancelled && (
                    <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-sm">
                      ✗ این قرارداد لغو شده است.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end gap-2">
            <button
              onClick={closeContractDetail}
              className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCancelReasonModal = () => {
    if (!showCancelReasonModal || !contractToCancel) return null;
    return (
      <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-slate-900 mb-2">لغو قرارداد</h3>
          <p className="text-sm text-slate-600 mb-4">
            لطفاً دلیل لغو قرارداد را وارد کنید.
          </p>
          <textarea
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="دلیل لغو..."
            className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 resize-none h-24"
          />
          <div className="flex gap-3 mt-4 justify-end">
            <button
              onClick={() => {
                setShowCancelReasonModal(false);
                setCancelReason("");
                setContractToCancel(null);
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
            >
              انصراف
            </button>
            <button
              onClick={() =>
                handleCancelContract(contractToCancel, cancelReason)
              }
              disabled={submitting || !cancelReason.trim()}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-rose-500 hover:bg-rose-600 disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? (
                <Loader2 size={16} className="animate-spin inline" />
              ) : (
                "تأیید لغو"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderPdfPreviewModal = () => {
    if (!showPdfPreview || !pdfBlobUrl) return null;
    return (
      <div className="fixed inset-0 z-70 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/60 backdrop-blur-sm">
        <div className="relative w-full max-w-6xl max-h-[95vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">
              پیش‌نمایش قرارداد
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={printPdf}
                className="text-xs bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1"
              >
                <Printer size={14} /> چاپ
              </button>
              <button
                onClick={() => downloadContractPdf(selectedContract?.id)}
                className="text-xs bg-indigo-500/15 text-indigo-600 hover:bg-indigo-500/25 px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1"
              >
                <Download size={14} /> دانلود
              </button>
              <button
                onClick={() => {
                  setShowPdfPreview(false);
                  if (pdfBlobUrl) {
                    URL.revokeObjectURL(pdfBlobUrl);
                    setPdfBlobUrl(null);
                  }
                }}
                className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto bg-slate-100 p-4">
            {pdfLoading ? (
              <div className="flex items-center justify-center h-96">
                <Loader2 size={40} className="animate-spin text-indigo-500" />
              </div>
            ) : (
              <iframe
                src={pdfBlobUrl}
                className="w-full h-[80vh] border-0 rounded-lg"
                title="PDF Preview"
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderShopDetailModal = () => {
    if (!selectedShop || detailType !== "shop") return null;
    const shop = shopDetail || selectedShop;
    const isPending = shop.status === "PENDING";

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                <Store size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {displayValue(shop.name || shop.shop_name)}
                </h3>
                <p className="text-xs text-slate-500">
                  مالک: {displayValue(shop.owner_name)} | تلفن:{" "}
                  {shop.phone || "—"}
                </p>
              </div>
            </div>
            <button
              onClick={closeShopDetail}
              className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {detailLoading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <Loader2 size={32} className="animate-spin mx-auto mb-4" />
                در حال بارگذاری اطلاعات...
              </div>
            ) : (
              <>
                {detailError && (
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{detailError}</span>
                    <button
                      onClick={() => setDetailError("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                {detailSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                    <CheckCircle size={16} />
                    {detailSuccess}
                    <button
                      onClick={() => setDetailSuccess("")}
                      className="mr-auto cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Building size={16} className="text-indigo-600" />
                      اطلاعات فروشگاه
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">نام:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(shop.name || shop.shop_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مالک:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(shop.owner_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تلفن:</span>
                        <span className="text-slate-900 font-english">
                          {shop.phone || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">آدرس:</span>
                        <span className="text-slate-900">
                          {shop.address || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">وضعیت:</span>
                        <ShopStatusBadge status={shop.status || "PENDING"} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <CreditCard size={16} className="text-indigo-600" />
                      حساب‌های بانکی
                    </h4>
                    {shopBankAccounts.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-sm text-slate-500">
                        هیچ حساب بانکی ثبت نشده است.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {shopBankAccounts.map((acc) => (
                          <div
                            key={acc.id}
                            className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-xs sm:text-sm"
                          >
                            <div className="flex justify-between">
                              <span className="text-slate-600">بانک:</span>
                              <span className="text-slate-900 font-medium">
                                {displayValue(acc.bank_name)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">
                                شماره حساب:
                              </span>
                              <span className="text-slate-900 font-english">
                                {acc.account_number || "—"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">IBAN:</span>
                              <span className="text-slate-900 font-english">
                                {acc.iban || "—"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">دارنده:</span>
                              <span className="text-slate-900">
                                {acc.account_holder || "—"}
                              </span>
                            </div>
                            {acc.is_default && (
                              <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                                پیش‌فرض
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {shopTransactions.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <History size={16} className="text-indigo-600" />
                      تراکنش‌های مالی
                    </h4>
                    <div className="overflow-x-auto bg-[#F7F7F7] rounded-2xl border border-white/10">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100/50">
                          <tr>
                            <th className="p-3 text-slate-600">تاریخ</th>
                            <th className="p-3 text-slate-600">مبلغ</th>
                            <th className="p-3 text-slate-600">نوع</th>
                            <th className="p-3 text-slate-600">وضعیت</th>
                            <th className="p-3 text-slate-600">توضیحات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                          {shopTransactions.slice(0, 10).map((tx) => (
                            <tr key={tx.id} className="hover:bg-slate-50/50">
                              <td className="p-3 text-slate-700">
                                {formatDateTime(tx.transaction_date)}
                              </td>
                              <td className="p-3 text-slate-700 font-english font-bold">
                                {formatMoney(tx.amount)}
                              </td>
                              <td className="p-3 text-slate-700">
                                {tx.transaction_type || "—"}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                    tx.status === "SUCCESS"
                                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/20"
                                      : tx.status === "FAILED"
                                      ? "bg-rose-500/15 text-rose-600 border-rose-500/20"
                                      : "bg-amber-500/15 text-amber-600 border-amber-500/20"
                                  }`}
                                >
                                  {tx.status === "SUCCESS"
                                    ? "موفق"
                                    : tx.status === "FAILED"
                                    ? "ناموفق"
                                    : "در انتظار"}
                                </span>
                              </td>
                              <td className="p-3 text-slate-600">
                                {tx.description || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {isPending && (
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                    <button
                      onClick={() => handleApproveShop(shop.id)}
                      disabled={submitting}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-2xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Check size={18} />
                      تأیید فروشگاه
                    </button>
                  </div>
                )}
                {shop.status === "APPROVED" && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-sm text-center">
                    ✓ این فروشگاه تأیید شده است.
                  </div>
                )}
                {shop.status === "REJECTED" && (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 text-sm text-center">
                    ✗ این فروشگاه رد شده است.
                  </div>
                )}
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end">
            <button
              onClick={closeShopDetail}
              className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  //  Main Render
  // ============================================================

  return (
    <div dir="rtl" className="space-y-6">
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 sm:p-8 bg-[#F7F7F7]! shadow-none! relative"
      >
        <div className="flex flex-row justify-between mb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eaeaeb] border border-blue-500/30 px-3.5 py-3 text-xs font-semibold text-[#0D6FFF]">
            <Banknote size={14} />
            مرکز مالی دفتر مرکزی
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-full border ${borderClass} ${bgBadge} px-3 py-3 text-xs text-[#0D6FFF] backdrop-blur-md`}
          >
            <Shield size={12} />
            <span>دسترسی دفتر مرکزی</span>
          </div>
        </div>
        <div className="max-w-6xl space-y-4">
          <h1
            className={`text-2xl sm:text-3xl lg:text-5xl font-bold tracking-tight leading-tight ${textPrimary}`}
          >
            مرکز مالی{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-l from-indigo-500 via-purple-500 to-pink-500">
              دفتر مرکزی
            </span>
          </h1>
          <p
            className={`text-sm sm:text-base ${textSecondary} max-w-2xl leading-relaxed`}
          >
            مدیریت تحویل فروش‌ها، تسویه فاکتورهای فروشگاه‌ها، مشاهده پروفایل
            مالی مشتریان، قراردادها و فروشگاه‌ها.
          </p>
        </div>
        <div className="absolute -left-12 -bottom-12 w-44 h-44 rounded-full bg-linear-to-tr from-indigo-500/10 to-purple-500/20 blur-xl pointer-events-none" />
      </LiquidGlass>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setFilterStatus("all");
                setFilterShop("all");
                setSearchQuery("");
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-[#0D6FFF] text-white shadow-lg"
                  : `${bgBadge} ${textSecondary} hover:${textPrimary} border ${borderClass}`
              }`}
            >
              <Icon size={16} /> {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative flex-1">
          <Search
            size={18}
            className={`absolute right-3 top-1/2 -translate-y-1/2 ${textTertiary}`}
          />
          <input
            type="text"
            placeholder={
              activeTab === "customers"
                ? "جستجو بر اساس نام، کد ملی یا موبایل..."
                : "جستجو بر اساس نام فروشگاه، مشتری یا شماره..."
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pr-10 pl-4 py-2.5 rounded-xl border ${borderClass} ${bgBadge} ${textPrimary} text-sm placeholder:${textTertiary} focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all`}
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={16} className={textTertiary} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`py-2.5 px-4 rounded-xl border ${borderClass} ${bgBadge} ${textPrimary} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all`}
          >
            <option value="all">همه وضعیت‌ها</option>
            {activeTab === "deliveries" && (
              <>
                <option value="PENDING">در انتظار</option>
                <option value="APPROVED">تأیید شده</option>
                <option value="REJECTED">رد شده</option>
                <option value="CANCELLED">لغو شده</option>
              </>
            )}
            {activeTab === "invoices" && (
              <>
                <option value="UNPAID">تسویه نشده</option>
                <option value="PARTIALLY_PAID">تسویه جزئی</option>
                <option value="PAID">تسویه کامل</option>
              </>
            )}
            {activeTab === "customers" && (
              <>
                <option value="verified">تأیید هویت شده</option>
                <option value="unverified">تأیید هویت نشده</option>
              </>
            )}
            {activeTab === "contracts" && (
              <>
                <option value="DRAFT">پیش‌نویس</option>
                <option value="ISSUED">صادر شده</option>
                <option value="APPROVED">تأیید شده</option>
                <option value="CANCELLED">لغو شده</option>
              </>
            )}
            {activeTab === "shops" && (
              <>
                <option value="PENDING">در انتظار تأیید</option>
                <option value="APPROVED">تأیید شده</option>
                <option value="REJECTED">رد شده</option>
              </>
            )}
          </select>
          {(activeTab === "deliveries" ||
            activeTab === "invoices" ||
            activeTab === "contracts") && (
            <select
              value={filterShop}
              onChange={(e) => setFilterShop(e.target.value)}
              className={`py-2.5 px-4 rounded-xl border ${borderClass} ${bgBadge} ${textPrimary} text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all`}
            >
              <option value="all">همه فروشگاه‌ها</option>
              {shops.map((shop) => (
                <option key={shop.id} value={String(shop.id)}>
                  {shop.name || shop.shop_name || `فروشگاه ${shop.id}`}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => {
              if (activeTab === "deliveries") fetchDeliveries();
              else if (activeTab === "invoices") fetchInvoices();
              else if (activeTab === "customers") fetchCustomers();
              else if (activeTab === "contracts") fetchContracts();
              else if (activeTab === "shops") fetchShops();
            }}
            className={`p-2.5 rounded-xl border ${borderClass} ${bgBadge} ${textSecondary} hover:${textPrimary} transition-all cursor-pointer`}
            title="بروزرسانی"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        {activeTab === "deliveries" && renderDeliveriesTab()}
        {activeTab === "invoices" && renderInvoicesTab()}
        {activeTab === "customers" && renderCustomersTab()}
        {activeTab === "contracts" && renderContractsTab()}
        {activeTab === "shops" && renderShopsTab()}
      </LiquidGlass>

      {renderDeliveryDetailModal()}
      {renderInvoiceDetailModal()}
      {renderCustomerDetailModal()}
      {renderContractDetailModal()}
      {renderShopDetailModal()}
      {renderRejectModal()}
      {renderSettleModal()}
      {renderCancelReasonModal()}
      {renderPdfPreviewModal()}

      <div
        className={`text-center text-xs ${textTertiary} py-4 border-t ${borderClass}`}
      >
        <span>شماره پشتیبانی دفتر مرکزی: ۰۲۱-۹۱۰۰۸۰۰</span>
        <span className="mx-4">|</span>
        <span>نسخه ۲.۰ • کلیه حقوق محفوظ است</span>
      </div>
    </div>
  );
};

export default FinancialCentralView;
