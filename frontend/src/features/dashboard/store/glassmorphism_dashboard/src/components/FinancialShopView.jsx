// FinancialShopView.jsx - بازنویسی کامل با اضافه شدن دکمه‌های چاپ، پیش‌نمایش و دانلود PDF در مودال قرارداد
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Search,
  Filter,
  AlertCircle,
  User,
  Calendar,
  Shield,
  TrendingUp,
  Wallet,
  X,
  RefreshCw,
  Loader2,
  Plus,
  Send,
  Building,
  Banknote,
  FileText,
  Check,
  ThumbsDown,
  FileSignature,
  Printer,
  Download,
  History,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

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
      icon: AlertCircle,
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
    PENDING: {
      label: "در انتظار",
      color: "bg-amber-500/15 text-amber-600 border-amber-500/20",
    },
    COMPLETED: {
      label: "تکمیل شده",
      color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/20",
    },
    FAILED: {
      label: "ناموفق",
      color: "bg-rose-500/15 text-rose-600 border-rose-500/20",
    },
    CANCELLED: {
      label: "لغو شده",
      color: "bg-slate-500/15 text-slate-600 border-slate-500/20",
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

// ============================================================
//  توابع کمکی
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
//  کامپوننت اصلی FinancialShopView
// ============================================================

export const FinancialShopView = ({ glassStyle, USERNAME, setActiveView }) => {
  // ---------- تم ----------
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

  // داده‌های تحویل
  const [deliveries, setDeliveries] = useState([]);
  const [sales, setSales] = useState([]);

  // داده‌های تسویه
  const [settlements, setSettlements] = useState([]);
  const [settlementDetail, setSettlementDetail] = useState(null);

  // داده‌های قرارداد
  const [contracts, setContracts] = useState([]);
  const [contractDetail, setContractDetail] = useState(null);

  // برای نمایش جزئیات
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [deliveryDetail, setDeliveryDetail] = useState(null);
  const [selectedSettlement, setSelectedSettlement] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailType, setDetailType] = useState(null);

  // وضعیت‌های ثبت تحویل جدید
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [selectedSaleId, setSelectedSaleId] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryDescription, setDeliveryDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // وضعیت‌های خطا و موفقیت
  const [detailError, setDetailError] = useState("");
  const [detailSuccess, setDetailSuccess] = useState("");

  // وضعیت‌های PDF
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  // ---------- توابع دریافت داده ----------

  // دریافت لیست تحویل‌های فروشگاه
  const fetchDeliveries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/shop/deliveries/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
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
  }, [filterStatus]);

  // دریافت لیست فروش‌های قابل تحویل
  const fetchSalesForDelivery = useCallback(async () => {
    try {
      const token = getAccessToken();
      if (!token) {
        console.warn("⚠️ توکن یافت نشد");
        return;
      }

      // تلاش با endpoint اصلی
      let response = await fetch(
        `${API_BASE_URL}/financial/shop/sales/available-for-delivery/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      let data;
      let list = [];

      if (response.ok) {
        data = await parseResponse(response);
        list = Array.isArray(data) ? data : data.results || [];
        console.log("✅ فروش‌های قابل تحویل دریافت شد:", list.length);
      } else {
        // اگر endpoint اصلی کار نکرد، از endpoint جایگزین استفاده کنیم
        console.warn(
          `⚠️ endpoint اصلی با خطا ${response.status} مواجه شد. تلاش با endpoint جایگزین...`
        );

        const fallbackResponse = await fetch(
          `${API_BASE_URL}/financial/shop/sales/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (fallbackResponse.ok) {
          const fallbackData = await parseResponse(fallbackResponse);
          const allSales = Array.isArray(fallbackData)
            ? fallbackData
            : fallbackData.results || [];
          // فیلتر فروش‌های قابل تحویل: وضعیت ACTIVE یا DRAFT و بدون تحویل
          list = allSales.filter(
            (s) =>
              (s.status === "ACTIVE" || s.status === "DRAFT") && !s.has_delivery
          );
          console.log(
            "✅ فروش‌های قابل تحویل از endpoint جایگزین دریافت شد:",
            list.length
          );
        } else {
          console.error("❌ هر دو endpoint خطا دادند");
          setSales([]);
          return;
        }
      }

      setSales(list);
    } catch (err) {
      console.error("❌ خطا در دریافت فروش‌های قابل تحویل:", err);
      setSales([]);
    }
  }, []);

  // دریافت لیست تسویه‌ها
  const fetchSettlements = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/shop/settlements/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
      if (params.toString()) url += `?${params.toString()}`;

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));

      const list = Array.isArray(data) ? data : data.results || [];
      setSettlements(list);
    } catch (err) {
      setError(err.message || "خطا در دریافت لیست تسویه‌ها");
      console.error("Fetch settlements error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  // دریافت لیست قراردادها
  const fetchContracts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      let url = `${API_BASE_URL}/financial/shop/contracts/`;
      const params = new URLSearchParams();
      if (filterStatus !== "all") params.append("status", filterStatus);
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
  }, [filterStatus]);

  // بارگذاری داده‌ها هنگام تغییر تب یا فیلتر
  useEffect(() => {
    if (activeTab === "deliveries") {
      fetchDeliveries();
      fetchSalesForDelivery();
    } else if (activeTab === "settlements") {
      fetchSettlements();
    } else if (activeTab === "contracts") {
      fetchContracts();
    }
  }, [
    activeTab,
    fetchDeliveries,
    fetchSettlements,
    fetchContracts,
    fetchSalesForDelivery,
  ]);

  // ============================================================
  //  دریافت جزئیات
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
        `${API_BASE_URL}/financial/shop/deliveries/${deliveryId}/`,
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

  const fetchSettlementDetail = useCallback(async (settlementId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("settlement");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/shop/settlements/${settlementId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await parseResponse(response);
      if (!response.ok) throw new Error(extractBackendError(data));
      setSettlementDetail(data);
    } catch (err) {
      setDetailError(err.message || "خطا در دریافت جزئیات تسویه");
      console.error("Fetch settlement detail error:", err);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const fetchContractDetail = useCallback(async (contractId) => {
    setDetailLoading(true);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("contract");
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/shop/contracts/${contractId}/`,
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

  // دریافت PDF قرارداد
  const fetchContractPdf = useCallback(
    async (contractId, openPreview = true) => {
      setPdfLoading(true);
      setDetailError("");
      try {
        const token = getAccessToken();
        if (!token) throw new Error("توکن ورود پیدا نشد.");

        const response = await fetch(
          `${API_BASE_URL}/financial/shop/contracts/${contractId}/pdf/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.ok) {
          const data = await parseResponse(response);
          throw new Error(extractBackendError(data));
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        if (openPreview) {
          setPdfBlobUrl(url);
          setShowPdfPreview(true);
        } else {
          // پرینت مستقیم با باز کردن در پنجره جدید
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
          // آزادسازی URL بعد از مدتی
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
      } catch (err) {
        setDetailError(err.message || "خطا در دریافت PDF قرارداد");
        console.error("Fetch PDF error:", err);
      } finally {
        setPdfLoading(false);
      }
    },
    []
  );

  const downloadContractPdf = useCallback(async (contractId) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const response = await fetch(
        `${API_BASE_URL}/financial/shop/contracts/${contractId}/pdf/`,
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
  }, []);

  const printPdf = useCallback(() => {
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
  }, [pdfBlobUrl]);

  // ============================================================
  //  ثبت تحویل جدید
  // ============================================================

  const handleSubmitDelivery = async (e) => {
    e.preventDefault();
    if (!selectedSaleId) {
      setDetailError("لطفاً یک فروش را انتخاب کنید.");
      return;
    }
    if (!deliveryDate) {
      setDetailError("لطفاً تاریخ تحویل را وارد کنید.");
      return;
    }

    setSubmitting(true);
    setDetailError("");
    setDetailSuccess("");

    try {
      const token = getAccessToken();
      if (!token) throw new Error("توکن ورود پیدا نشد.");

      const payload = {
        delivered_at: new Date(deliveryDate).toISOString(),
        description: deliveryDescription.trim() || undefined,
      };

      const response = await fetch(
        `${API_BASE_URL}/financial/shop/sales/${selectedSaleId}/delivery/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const data = await parseResponse(response);
      if (!response.ok) {
        throw new Error(extractBackendError(data));
      }

      setDetailSuccess(
        "تحویل با موفقیت ثبت شد و در انتظار بررسی دفتر مرکزی است."
      );
      setShowDeliveryForm(false);
      setSelectedSaleId("");
      setDeliveryDate("");
      setDeliveryDescription("");
      await fetchDeliveries();
      await fetchSalesForDelivery();
    } catch (err) {
      setDetailError(
        err.message || "خطا در ثبت تحویل. لطفاً دوباره تلاش کنید."
      );
      console.error("Submit delivery error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================================
  //  باز کردن جزئیات
  // ============================================================

  const openDeliveryDetail = (delivery) => {
    setSelectedDelivery(delivery);
    setSelectedSettlement(null);
    setSelectedContract(null);
    setDeliveryDetail(null);
    setSettlementDetail(null);
    setContractDetail(null);
    setDetailError("");
    setDetailSuccess("");
    fetchDeliveryDetail(delivery.id);
  };

  const closeDeliveryDetail = () => {
    setSelectedDelivery(null);
    setDeliveryDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setDetailType(null);
  };

  const openSettlementDetail = (settlement) => {
    setSelectedSettlement(settlement);
    setSelectedDelivery(null);
    setSelectedContract(null);
    setSettlementDetail(null);
    setDeliveryDetail(null);
    setContractDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("settlement");
    fetchSettlementDetail(settlement.id);
  };

  const closeSettlementDetail = () => {
    setSelectedSettlement(null);
    setSettlementDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setDetailType(null);
  };

  const openContractDetail = (contract) => {
    setSelectedContract(contract);
    setSelectedDelivery(null);
    setSelectedSettlement(null);
    setContractDetail(null);
    setDeliveryDetail(null);
    setSettlementDetail(null);
    setDetailError("");
    setDetailSuccess("");
    setDetailType("contract");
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

  // ============================================================
  //  فیلتر و جستجو (با استفاده از String() برای جلوگیری از خطا)
  // ============================================================

  const filteredDeliveries = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return deliveries.filter((d) => {
      const customerName = String(d.customer_name || "").toLowerCase();
      const shopName = String(d.shop_name || "").toLowerCase();
      const saleId = String(d.sale_id || "");
      const matchSearch =
        customerName.includes(search) ||
        shopName.includes(search) ||
        saleId.includes(search);
      const matchStatus = filterStatus === "all" || d.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [deliveries, searchQuery, filterStatus]);

  const filteredSettlements = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return settlements.filter((s) => {
      const ref = String(s.reference_number || "").toLowerCase();
      const desc = String(s.description || "").toLowerCase();
      const id = String(s.id);
      const matchSearch =
        ref.includes(search) || desc.includes(search) || id.includes(search);
      const matchStatus = filterStatus === "all" || s.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [settlements, searchQuery, filterStatus]);

  const filteredContracts = useMemo(() => {
    const search = searchQuery.toLowerCase();
    return contracts.filter((c) => {
      const contractNumber = String(c.contract_number || "").toLowerCase();
      const customerName = String(c.customer_name || "").toLowerCase();
      const id = String(c.id);
      const matchSearch =
        contractNumber.includes(search) ||
        customerName.includes(search) ||
        id.includes(search);
      const matchStatus = filterStatus === "all" || c.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [contracts, searchQuery, filterStatus]);

  // ============================================================
  //  رندر تب‌ها
  // ============================================================

  const tabs = [
    { id: "deliveries", label: "تحویل‌ها", icon: Truck },
    { id: "settlements", label: "تسویه‌ها", icon: Banknote },
    { id: "contracts", label: "قراردادها", icon: FileSignature },
  ];

  // ============================================================
  //  رندر لیست تحویل‌ها
  // ============================================================

  const renderDeliveriesTab = () => (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setShowDeliveryForm(true);
            setDetailError("");
            setDetailSuccess("");
            fetchSalesForDelivery();
          }}
          className="flex items-center gap-2 bg-[#0D6FFF] hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer"
        >
          <Plus size={18} />
          ثبت تحویل جدید
        </button>
      </div>

      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
              <th className="pb-3 font-semibold">مشتری</th>
              <th className="pb-3 font-semibold">فروشگاه</th>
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
                  هیچ تحویلی ثبت نشده است.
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
                      {displayValue(delivery.customer_name)}
                    </div>
                  </td>
                  <td>
                    <div className={`font-semibold ${textPrimary}`}>
                      {displayValue(delivery.shop_name)}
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
                    <button
                      onClick={() => openDeliveryDetail(delivery)}
                      className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold"
                    >
                      <Eye size={14} className="inline ml-0.5" /> جزئیات
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ============================================================
  //  رندر لیست تسویه‌ها
  // ============================================================

  const renderSettlementsTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">شماره تراکنش</th>
            <th className="pb-3 font-semibold">مبلغ</th>
            <th className="pb-3 font-semibold">تاریخ</th>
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
          ) : filteredSettlements.length === 0 ? (
            <tr>
              <td colSpan={5} className={`py-8 text-center ${textTertiary}`}>
                هیچ تسویه‌ای یافت نشد.
              </td>
            </tr>
          ) : (
            filteredSettlements.map((settlement) => (
              <tr
                key={settlement.id}
                className={`${hoverRow} transition-colors cursor-pointer`}
                onClick={() => openSettlementDetail(settlement)}
              >
                <td className="py-4">
                  <span className={`font-bold ${textPrimary} font-english`}>
                    {settlement.reference_number || `#${settlement.id}`}
                  </span>
                </td>
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(settlement.amount)}
                </td>
                <td className={`${textTertiary} text-xs`}>
                  {settlement.created_at
                    ? formatDate(settlement.created_at)
                    : "—"}
                </td>
                <td>
                  <SettlementStatusBadge status={settlement.status} />
                </td>
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => openSettlementDetail(settlement)}
                    className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold"
                  >
                    <Eye size={14} className="inline ml-0.5" /> جزئیات
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  // ============================================================
  //  رندر لیست قراردادها
  // ============================================================

  const renderContractsTab = () => (
    <div className="overflow-x-auto no-scrollbar">
      <table className="w-full text-right border-collapse">
        <thead>
          <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
            <th className="pb-3 font-semibold">شماره قرارداد</th>
            <th className="pb-3 font-semibold">مشتری</th>
            <th className="pb-3 font-semibold">مبلغ</th>
            <th className="pb-3 font-semibold">تاریخ ایجاد</th>
            <th className="pb-3 font-semibold">تاریخ صدور</th>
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
              <td colSpan={7} className="py-8 text-center">
                <Loader2 size={24} className="animate-spin mx-auto" />
              </td>
            </tr>
          ) : filteredContracts.length === 0 ? (
            <tr>
              <td colSpan={7} className={`py-8 text-center ${textTertiary}`}>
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
                <td className="py-4">
                  <span className={`font-bold ${textPrimary} font-english`}>
                    {contract.contract_number || `#${contract.id}`}
                  </span>
                </td>
                <td>
                  <div className={`font-semibold ${textPrimary}`}>
                    {displayValue(contract.customer_name)}
                  </div>
                </td>
                <td
                  className={`font-semibold ${textPrimary} font-english text-xs`}
                >
                  {formatMoney(contract.total_amount)}
                </td>
                <td className={`${textTertiary} text-xs`}>
                  {contract.created_at ? formatDate(contract.created_at) : "—"}
                </td>
                <td className={`${textTertiary} text-xs`}>
                  {contract.issued_at ? formatDate(contract.issued_at) : "—"}
                </td>
                <td>
                  <ContractStatusBadge status={contract.status} />
                </td>
                <td
                  className="py-4 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => openContractDetail(contract)}
                    className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold ml-2"
                  >
                    <Eye size={14} className="inline ml-0.5" /> جزئیات
                  </button>
                  {contract.status === "ISSUED" && (
                    <button
                      onClick={() => fetchContractPdf(contract.id, true)}
                      className="text-xs bg-blue-500/15 text-blue-600 hover:bg-blue-500/25 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                    >
                      <Printer size={14} className="inline ml-0.5" /> PDF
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
  //  مودال‌ها
  // ============================================================

  // --- مودال ثبت تحویل جدید ---
  const renderDeliveryFormModal = () => {
    if (!showDeliveryForm) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
        <div
          style={{
            backdropFilter: "blur(40px) saturate(185%)",
            WebkitBackdropFilter: "blur(40px) saturate(185%)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
          }}
          className="relative w-full max-w-2xl max-h-[92vh] overflow-hidden rounded-[36px] bg-white flex flex-col"
        >
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                <Truck size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  ثبت تحویل جدید
                </h3>
                <p className="text-xs text-slate-500">
                  اطلاعات تحویل فروش را وارد کنید
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setShowDeliveryForm(false);
                setSelectedSaleId("");
                setDeliveryDate("");
                setDeliveryDescription("");
                setDetailError("");
                setDetailSuccess("");
              }}
              className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 transition-all cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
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

            <form onSubmit={handleSubmitDelivery} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  فروش <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedSaleId}
                  onChange={(e) => setSelectedSaleId(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 bg-white"
                  required
                >
                  <option value="">انتخاب فروش...</option>
                  {sales.map((sale) => (
                    <option key={sale.id} value={sale.id}>
                      #{sale.id} - {displayValue(sale.customer_name)} -{" "}
                      {formatMoney(sale.total_amount || sale.amount)}
                    </option>
                  ))}
                </select>
                {sales.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1">
                    هیچ فروش قابل تحویلی یافت نشد.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  تاریخ تحویل <span className="text-rose-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  توضیحات
                </label>
                <textarea
                  value={deliveryDescription}
                  onChange={(e) => setDeliveryDescription(e.target.value)}
                  placeholder="توضیحات تحویل (اختیاری)..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 bg-white resize-none h-24"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeliveryForm(false);
                    setSelectedSaleId("");
                    setDeliveryDate("");
                    setDeliveryDescription("");
                    setDetailError("");
                    setDetailSuccess("");
                  }}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedSaleId || !deliveryDate}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Send size={18} />
                  )}
                  ثبت تحویل
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // --- مودال جزئیات تحویل ---
  const renderDeliveryDetailModal = () => {
    if (!selectedDelivery || detailType !== "delivery") return null;
    const data = deliveryDetail || selectedDelivery;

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
                  فروشگاه: {displayValue(data.shop_name)} | مشتری:{" "}
                  {displayValue(data.customer_name)}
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
          <div className="px-6 py-4 bg-slate-50/50 border-b border-white/5 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500">وضعیت:</span>
              <DeliveryStatusBadge status={data.status} />
            </div>
            {data.rejection_reason && data.status === "REJECTED" && (
              <div className="flex items-center gap-2 text-rose-600">
                <AlertCircle size={14} />
                <span>دلیل رد: {data.rejection_reason}</span>
              </div>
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
                          {displayValue(data.shop_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مشتری:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(data.customer_name)}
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
                      {data.reviewed_by_id && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">بررسی‌کننده:</span>
                          <span className="text-slate-900 font-english">
                            #{data.reviewed_by_id}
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
                {data.status === "REJECTED" && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                    <div className="flex items-start gap-3">
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">تحویل رد شده است</p>
                        <p className="text-xs mt-1">
                          می‌توانید اطلاعات را اصلاح کرده و مجدداً ارسال کنید.
                          برای این کار از بخش ثبت تحویل جدید اقدام کنید.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {data.status === "APPROVED" && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                    <div className="flex items-center gap-3">
                      <CheckCircle size={18} />
                      <span className="font-bold">✓ تحویل تأیید شده است</span>
                    </div>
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

  // --- مودال جزئیات تسویه ---
  const renderSettlementDetailModal = () => {
    if (!selectedSettlement || detailType !== "settlement") return null;
    const data = settlementDetail || selectedSettlement;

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
                <Banknote size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  جزئیات تسویه
                </h3>
                <p className="text-xs text-slate-500">
                  شماره پیگیری: {data.reference_number || `#${data.id}`}
                </p>
              </div>
            </div>
            <button
              onClick={closeSettlementDetail}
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
                      <FileText size={16} className="text-indigo-600" />
                      اطلاعات تراکنش
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">شماره پیگیری:</span>
                        <span className="text-slate-900 font-english">
                          {data.reference_number || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مبلغ:</span>
                        <span className="text-slate-900 font-bold font-english">
                          {formatMoney(data.amount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">وضعیت:</span>
                        <SettlementStatusBadge status={data.status} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">تاریخ:</span>
                        <span className="text-slate-900">
                          {data.created_at
                            ? formatDateTime(data.created_at)
                            : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Building size={16} className="text-indigo-600" />
                      اطلاعات بانکی
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">بانک:</span>
                        <span className="text-slate-900">
                          {displayValue(data.bank_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">شماره حساب:</span>
                        <span className="text-slate-900 font-english">
                          {data.account_number || "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">IBAN:</span>
                        <span className="text-slate-900 font-english">
                          {data.iban || "—"}
                        </span>
                      </div>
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
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end">
            <button
              onClick={closeSettlementDetail}
              className="bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-xs px-6 py-3 rounded-2xl transition-all active:scale-95 cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </div>
    );
  };

  // --- مودال جزئیات قرارداد (با دکمه‌های کامل) ---
  const renderContractDetailModal = () => {
    if (!selectedContract || detailType !== "contract") return null;
    const data = contractDetail || selectedContract;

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
                <FileSignature size={22} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {data.contract_number || `قرارداد #${data.id}`}
                </h3>
                <p className="text-xs text-slate-500">
                  مشتری: {displayValue(data.customer_name)}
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
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <User size={16} className="text-indigo-600" />
                      اطلاعات مشتری
                    </h4>
                    <div className="p-4 rounded-2xl bg-[#F7F7F7] border border-white/5 space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">نام مشتری:</span>
                        <span className="text-slate-900 font-medium">
                          {displayValue(data.customer_name)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">مبلغ کل:</span>
                        <span className="text-slate-900 font-bold font-english">
                          {formatMoney(data.total_amount)}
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
                {data.status === "ISSUED" && (
                  <div className="flex flex-wrap gap-3 pt-4 border-t border-white/10">
                    <button
                      onClick={() => fetchContractPdf(data.id, true)}
                      disabled={pdfLoading}
                      className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Eye size={16} /> پیش‌نمایش PDF
                    </button>
                    <button
                      onClick={() => fetchContractPdf(data.id, false)}
                      disabled={pdfLoading}
                      className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 cursor-pointer"
                    >
                      <Printer size={16} /> چاپ مستقیم
                    </button>
                    <button
                      onClick={() => downloadContractPdf(data.id)}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer"
                    >
                      <Download size={16} /> دانلود PDF
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="p-6 border-t border-white/10 bg-[#F7F7F7] flex justify-end">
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

  // --- مودال پیش‌نمایش PDF ---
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

  // ============================================================
  //  رندر اصلی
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
            مرکز مالی فروشگاه
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-full border ${borderClass} ${bgBadge} px-3 py-3 text-xs text-[#0D6FFF] backdrop-blur-md`}
          >
            <Shield size={12} />
            <span>دسترسی فروشگاه</span>
          </div>
        </div>
        <div className="max-w-6xl space-y-4">
          <h1
            className={`text-2xl sm:text-3xl lg:text-5xl font-bold tracking-tight leading-tight ${textPrimary}`}
          >
            مرکز مالی{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-l from-indigo-500 via-purple-500 to-pink-500">
              فروشگاه
            </span>
          </h1>
          <p
            className={`text-sm sm:text-base ${textSecondary} max-w-2xl leading-relaxed`}
          >
            مدیریت تحویل فروش‌ها، مشاهده تسویه‌های مالی و قراردادهای فروشگاه.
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
              {tab.id === "deliveries" &&
                deliveries.filter((d) => d.status === "PENDING").length > 0 && (
                  <span className="bg-amber-500 text-white text-[10px] rounded-full px-2 py-0.5">
                    {deliveries.filter((d) => d.status === "PENDING").length}
                  </span>
                )}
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
              activeTab === "deliveries"
                ? "جستجو بر اساس نام مشتری، فروشگاه یا شماره فروش..."
                : activeTab === "settlements"
                ? "جستجو بر اساس شماره پیگیری یا توضیحات..."
                : "جستجو بر اساس شماره قرارداد یا نام مشتری..."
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
                <option value="PENDING">در انتظار بررسی</option>
                <option value="APPROVED">تأیید شده</option>
                <option value="REJECTED">رد شده</option>
                <option value="CANCELLED">لغو شده</option>
              </>
            )}
            {activeTab === "settlements" && (
              <>
                <option value="PENDING">در انتظار</option>
                <option value="COMPLETED">تکمیل شده</option>
                <option value="FAILED">ناموفق</option>
                <option value="CANCELLED">لغو شده</option>
              </>
            )}
            {activeTab === "contracts" && (
              <>
                <option value="DRAFT">پیش‌نویس</option>
                <option value="ISSUED">صادر شده</option>
                <option value="APPROVED">تأیید شده</option>
                <option value="CANCELLED">لغو شده</option>
                <option value="REJECTED">رد شده</option>
              </>
            )}
          </select>
          <button
            onClick={() => {
              if (activeTab === "deliveries") fetchDeliveries();
              else if (activeTab === "settlements") fetchSettlements();
              else if (activeTab === "contracts") fetchContracts();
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
        {activeTab === "settlements" && renderSettlementsTab()}
        {activeTab === "contracts" && renderContractsTab()}
      </LiquidGlass>

      {renderDeliveryFormModal()}
      {renderDeliveryDetailModal()}
      {renderSettlementDetailModal()}
      {renderContractDetailModal()}
      {renderPdfPreviewModal()}

      <div
        className={`text-center text-xs ${textTertiary} py-4 border-t ${borderClass}`}
      >
        <span>شماره پشتیبانی مرکز مالی: ۰۲۱-۹۱۰۰۸۰۰</span>
        <span className="mx-4">|</span>
        <span>نسخه ۲.۰ • کلیه حقوق محفوظ است</span>
      </div>
    </div>
  );
};

export default FinancialShopView;
