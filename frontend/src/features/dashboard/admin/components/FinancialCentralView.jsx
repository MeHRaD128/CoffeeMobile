// FinancialCentralView.jsx
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Users,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Download,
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
  Upload,
  Edit,
  Trash2,
  Ban,
  Briefcase,
  RefreshCw,
  Loader2,
  Truck,
  Check,
  ThumbsDown,
  Banknote,
  History,
  Send,
} from "lucide-react";
import { LiquidGlass } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlass";

// ============================================================
//  کامپوننت‌های وضعیت (Status Badges)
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

// ============================================================
//  توابع کمکی
// ============================================================

const formatMoney = (amount) => {
  const numericAmount = Number(amount || 0);
  return `${numericAmount.toLocaleString("fa-IR")} تومان`;
};

const formatDate = (date) => {
  if (!date) return "-";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("fa-IR");
};

const formatDateTime = (date) => {
  if (!date) return "-";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleString("fa-IR");
};

// ============================================================
//  دریافت توکن و API Fetch
// ============================================================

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
//  کامپوننت اصلی FinancialCentralView
// ============================================================

export const FinancialCentralView = ({ glassStyle, USERNAME, setActiveView }) => {
  // ---------- تم ----------
  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";
  const textQuaternary = isLight ? "text-slate-400" : "text-white/40";
  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";
  const bgCard = isLight ? "bg-slate-950/5" : "bg-white/5";
  const hoverRow = isLight ? "hover:bg-indigo-500/5" : "hover:bg-white/5";

  // ---------- State ----------
  const [activeTab, setActiveTab] = useState("deliveries");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterShop, setFilterShop] = useState("all");

  // داده‌های اصلی
  const [deliveries, setDeliveries] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [shops, setShops] = useState([]);

  // برای نمایش جزئیات
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // داده‌های جزئیات
  const [deliveryDetail, setDeliveryDetail] = useState(null);
  const [invoiceDetail, setInvoiceDetail] = useState(null);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [selectedBankAccountId, setSelectedBankAccountId] = useState(null);

  // وضعیت‌های عملیات
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showSettleModal, setShowSettleModal] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [settleDescription, setSettleDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // وضعیت‌های خطا و موفقیت
  const [detailError, setDetailError] = useState("");
  const [detailSuccess, setDetailSuccess] = useState("");

  // ---------- توابع دریافت داده ----------

  // دریافت لیست تحویل‌ها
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

  // دریافت لیست فاکتورها
  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/central/shop-invoices/`;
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
      setInvoices(list);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست فاکتورها");
      console.error("Fetch invoices error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterShop]);

  // دریافت لیست فروشگاه‌ها (برای فیلتر)
  const fetchShops = useCallback(async () => {
    try {
      const token = getAccessToken();
      if (!token) return;
      const response = await fetch(`${API_BASE_URL}/shops/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (response.ok) {
        const list = Array.isArray(data) ? data : data.results || [];
        setShops(list);
      }
    } catch (err) {
      console.error("Fetch shops error:", err);
    }
  }, []);

  // بارگذاری داده‌ها هنگام تغییر تب یا فیلتر
  useEffect(() => {
    if (activeTab === "deliveries") fetchDeliveries();
    else if (activeTab === "invoices") fetchInvoices();
  }, [activeTab, fetchDeliveries, fetchInvoices]);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  // ============================================================
  //  دریافت جزئیات تحویل
  // ============================================================

  const fetchDeliveryDetail = useCallback(async (deliveryId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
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

  // ============================================================
  //  دریافت جزئیات فاکتور و حساب‌های بانکی
  // ============================================================

  const fetchInvoiceDetail = useCallback(async (invoiceId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const [invoiceResponse, bankResponse] = await Promise.all([
        fetch(
          `${API_BASE_URL}/financial/central/shop-invoices/${invoiceId}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        ),
        fetch(
          `${API_BASE_URL}/financial/central/shops/${invoiceId}/bank-accounts/`,
          { headers: { Authorization: `Bearer ${token}` } }
        ),
      ]);

      const invoiceData = await parseResponse(invoiceResponse);
      if (!invoiceResponse.ok) throw new Error(extractBackendError(invoiceData));
      setInvoiceDetail(invoiceData);

      let bankData = [];
      if (bankResponse.ok) {
        bankData = await parseResponse(bankResponse);
        bankData = Array.isArray(bankData) ? bankData : bankData.results || [];
      }
      setBankAccounts(bankData);
      const defaultAccount = bankData.find((acc) => acc.is_default && acc.is_active);
      setSelectedBankAccountId(defaultAccount?.id || (bankData.length > 0 ? bankData[0].id : null));
    } catch (err) {
      setDetailError(err.message || "خطا در دریافت جزئیات فاکتور");
      console.error("Fetch invoice detail error:", err);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  // ============================================================
  //  عملیات‌های تحویل
  // ============================================================

  // تأیید تحویل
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
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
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

  // رد تحویل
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
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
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

  // ============================================================
  //  عملیات‌های تسویه
  // ============================================================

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
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            bank_account_id: selectedBankAccountId,
            tracking_number: trackingNumber.trim() || undefined,
            description: settleDescription.trim() || undefined,
          }),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      setDetailSuccess(`تسویه با موفقیت انجام شد. مبلغ: ${formatMoney(data.amount)}`);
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

  // ============================================================
  //  باز کردن جزئیات
  // ============================================================

  const openDeliveryDetail = (delivery) => {
    setSelectedDelivery(delivery);
    setDeliveryDetail(null);
    setDetailError("");
    setDetailSuccess("");
    fetchDeliveryDetail(delivery.id);
  };

  const closeDeliveryDetail = () => {
    setSelectedDelivery(null);
    setDeliveryDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setShowRejectModal(false);
    setRejectReason("");
  };

  const openInvoiceDetail = (invoice) => {
    setSelectedInvoice(invoice);
    setInvoiceDetail(null);
    setBankAccounts([]);
    setSelectedBankAccountId(null);
    setDetailError("");
    setDetailSuccess("");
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
  };

  // ============================================================
  //  فیلتر و جستجو
  // ============================================================

  const filteredDeliveries = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return deliveries.filter((d) => {
      const matchSearch =
        d.shop_name?.toLowerCase().includes(search) ||
        "" ||
        d.customer_name?.toLowerCase().includes(search) ||
        "" ||
        String(d.sale_id).includes(search) ||
        "";
      const matchStatus = filterStatus === "all" || d.status === filterStatus;
      const matchShop = filterShop === "all" || String(d.shop_id) === filterShop;
      return matchSearch && matchStatus && matchShop;
    });
  }, [deliveries, searchQuery, filterStatus, filterShop]);

  const filteredInvoices = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return invoices.filter((inv) => {
      const matchSearch =
        inv.shop_name?.toLowerCase().includes(search) ||
        "" ||
        inv.customer_name?.toLowerCase().includes(search) ||
        "" ||
        inv.invoice_number?.toLowerCase().includes(search) ||
        "";
      const matchStatus = filterStatus === "all" || inv.status === filterStatus;
      const matchShop = filterShop === "all" || String(inv.shop) === filterShop;
      return matchSearch && matchStatus && matchShop;
    });
  }, [invoices, searchQuery, filterStatus, filterShop]);

  // ============================================================
  //  رندر تب‌ها
  // ============================================================

  const tabs = [
    { id: "deliveries", label: "تحویل‌ها", icon: Truck },
    { id: "invoices", label: "فاکتورها و تسویه", icon: FileText },
  ];

  // ============================================================
  //  رندر لیست تحویل‌ها
  // ============================================================

  const renderDeliveriesTab = () => {
    return (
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
                <td colSpan={6} className={`py-8 text-center ${textTertiary}`}>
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
                      {delivery.shop_name || "نامشخص"}
                    </div>
                  </td>
                  <td>
                    <div className={`font-semibold ${textPrimary}`}>
                      {delivery.customer_name || "نامشخص"}
                    </div>
                  </td>
                  <td
                    className={`font-semibold ${textPrimary} font-english text-xs`}
                  >
                    {formatMoney(delivery.sale_amount)}
                  </td>
                  <td className={`${textTertiary} text-xs`}>
                    {delivery.delivered_at ? formatDate(delivery.delivered_at) : "-"}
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
                          <Check size={14} className="inline ml-0.5" />
                          تأیید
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
                          <ThumbsDown size={14} className="inline ml-0.5" />
                          رد
                        </button>
                      </>
                    )}
                    {delivery.status === "APPROVED" && (
                      <span className="text-xs text-emerald-500 font-semibold">✓ تأیید شده</span>
                    )}
                    {delivery.status === "REJECTED" && (
                      <span className="text-xs text-rose-500 font-semibold">✗ رد شده</span>
                    )}
                    {delivery.status === "CANCELLED" && (
                      <span className="text-xs text-slate-500 font-semibold">لغو شده</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  // ============================================================
  //  رندر لیست فاکتورها
  // ============================================================

  const renderInvoicesTab = () => {
    return (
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
                <td colSpan={8} className={`py-8 text-center ${textTertiary}`}>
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
                      {invoice.shop_name || "نامشخص"}
                    </div>
                  </td>
                  <td>
                    <div className={`font-semibold ${textPrimary}`}>
                      {invoice.customer_name || "نامشخص"}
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
                    {formatMoney(invoice.remaining_amount || invoice.total_amount || 0)}
                  </td>
                  <td>
                    <SettlementStatusBadge status={invoice.settlement_status || "UNPAID"} />
                  </td>
                  <td
                    className="py-4 text-left"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {invoice.settlement_status !== "PAID" && invoice.status !== "CANCELLED" && invoice.status !== "REFUNDED" && (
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
                        <Banknote size={14} className="inline ml-0.5" />
                        تسویه
                      </button>
                    )}
                    {invoice.settlement_status === "PAID" && (
                      <span className="text-xs text-emerald-500 font-semibold">✓ تسویه کامل</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  // ============================================================
  //  مودال جزئیات تحویل
  // ============================================================

  const renderDeliveryDetailModal = () => {
    if (!selectedDelivery) return null;
    const data = deliveryDetail || selectedDelivery;
    const isPending = data.status === "PENDING";
    const isApproved = data.status === "APPROVED";
    const isRejected = data.status === "REJECTED";

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          {/* Header */}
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
                  فروشگاه: {data.shop_name || "-"} | مشتری: {data.customer_name || "-"}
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

          {/* Content */}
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
                        <span className="text-slate-900 font-english">#{data.sale_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">فروشگاه:</span>
                        <span className="text-slate-900 font-medium">{data.shop_name || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مشتری:</span>
                        <span className="text-slate-900 font-medium">{data.customer_name || "-"}</span>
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
                          {data.delivered_at ? formatDateTime(data.delivered_at) : "-"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ ثبت:</span>
                        <span className="text-slate-900">
                          {data.created_at ? formatDateTime(data.created_at) : "-"}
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
                    <h4 className="text-sm font-bold text-slate-900">توضیحات</h4>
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

                {/* عملیات */}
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

          {/* Footer */}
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

  // ============================================================
  //  مودال رد تحویل
  // ============================================================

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
              {submitting ? <Loader2 size={16} className="animate-spin inline" /> : "تأیید رد"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  //  مودال جزئیات فاکتور و تسویه
  // ============================================================

  const renderInvoiceDetailModal = () => {
    if (!selectedInvoice) return null;
    const data = invoiceDetail || selectedInvoice;
    const isSettled = data.settlement_status === "PAID";
    const isSettleable = data.settlement_status !== "PAID" && data.status !== "CANCELLED" && data.status !== "REFUNDED";

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255, 255, 255, 0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          {/* Header */}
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
                  فروشگاه: {data.shop_name || "-"} | مشتری: {data.customer_name || "-"}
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

          {/* Content */}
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

                {/* خلاصه مالی */}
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
                      {formatMoney(data.remaining_amount || data.total_amount || 0)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 text-center">
                    <p className="text-xs text-slate-500">وضعیت تسویه</p>
                    <SettlementStatusBadge status={data.settlement_status || "UNPAID"} />
                  </div>
                </div>

                {/* اطلاعات فاکتور */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileText size={16} className="text-indigo-600" />
                      مشخصات فاکتور
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">شماره فاکتور:</span>
                        <span className="text-slate-900 font-english">{data.invoice_number || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">وضعیت فاکتور:</span>
                        <InvoiceStatusBadge status={data.status} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ صدور:</span>
                        <span className="text-slate-900">{formatDate(data.issued_at)}</span>
                      </div>
                      {data.paid_at && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">تاریخ پرداخت:</span>
                          <span className="text-slate-900">{formatDate(data.paid_at)}</span>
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
                        <span className="text-slate-900 font-medium">{data.shop_name || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مشتری:</span>
                        <span className="text-slate-900 font-medium">{data.customer_name || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">شناسه مشتری:</span>
                        <span className="text-slate-900 font-english">{data.customer || "-"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* تراکنش‌ها */}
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
                              <td className="p-3 text-slate-700">{formatDateTime(tx.transaction_date)}</td>
                              <td className="p-3 text-slate-700 font-english font-bold">
                                {formatMoney(tx.amount)}
                              </td>
                              <td className="p-3 text-slate-600 font-english">{tx.tracking_number || "-"}</td>
                              <td className="p-3 text-slate-600">{tx.description || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* دکمه تسویه */}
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

          {/* Footer */}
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

  // ============================================================
  //  مودال تسویه
  // ============================================================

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
                <span className="font-bold text-amber-600 font-english">{formatMoney(remaining)}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">تسویه به صورت کامل مبلغ باقی‌مانده انجام می‌شود.</p>
            </div>

            {/* انتخاب حساب بانکی */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">حساب بانکی مقصد</label>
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
                        <div className="font-semibold text-slate-900">{acc.bank_name}</div>
                        <div className="text-slate-600 text-xs">شماره حساب: {acc.account_number}</div>
                        <div className="text-slate-500 text-xs">IBAN: {acc.iban}</div>
                        {acc.is_default && (
                          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">پیش‌فرض</span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">شماره پیگیری (اختیاری)</label>
              <input
                type="text"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="مثال: TRX-123456"
                className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">توضیحات (اختیاری)</label>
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
              disabled={submitting || bankAccounts.length === 0 || !selectedBankAccountId}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all cursor-pointer"
            >
              {submitting ? <Loader2 size={16} className="animate-spin inline" /> : "تأیید تسویه"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  //  رندر اصلی
  // ============================================================

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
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
            مدیریت تحویل فروش‌ها و تسویه فاکتورهای فروشگاه‌ها.
          </p>
        </div>
        <div className="absolute -left-12 -bottom-12 w-44 h-44 rounded-full bg-linear-to-tr from-indigo-500/10 to-purple-500/20 blur-xl pointer-events-none" />
      </LiquidGlass>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      )}

      {/* Tabs */}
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
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative flex-1">
          <Search
            size={18}
            className={`absolute right-3 top-1/2 -translate-y-1/2 ${textTertiary}`}
          />
          <input
            type="text"
            placeholder="جستجو بر اساس نام فروشگاه، مشتری یا شماره..."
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
            {activeTab === "deliveries" ? (
              <>
                <option value="PENDING">در انتظار</option>
                <option value="APPROVED">تأیید شده</option>
                <option value="REJECTED">رد شده</option>
                <option value="CANCELLED">لغو شده</option>
              </>
            ) : (
              <>
                <option value="UNPAID">تسویه نشده</option>
                <option value="PARTIALLY_PAID">تسویه جزئی</option>
                <option value="PAID">تسویه کامل</option>
                <option value="CANCELLED">لغو شده</option>
                <option value="REFUNDED">برگشت خورده</option>
              </>
            )}
          </select>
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
          <button
            onClick={() => {
              if (activeTab === "deliveries") fetchDeliveries();
              else fetchInvoices();
            }}
            className={`p-2.5 rounded-xl border ${borderClass} ${bgBadge} ${textSecondary} hover:${textPrimary} transition-all cursor-pointer`}
            title="بروزرسانی"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Content */}
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        {activeTab === "deliveries" && renderDeliveriesTab()}
        {activeTab === "invoices" && renderInvoicesTab()}
      </LiquidGlass>

      {/* Modals */}
      {renderDeliveryDetailModal()}
      {renderInvoiceDetailModal()}
      {renderRejectModal()}
      {renderSettleModal()}

      {/* Footer */}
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
