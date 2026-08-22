import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  Building,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  PauseCircle,
  X,
  User,
  Calendar,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { LiquidGlass } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlass";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const CENTRAL_SHOPS_LIST_URL = `${API_BASE_URL}/central/shops/`;

const getShopDetailsUrl = (shopId) =>
  `${API_BASE_URL}/central/shops/${shopId}/`;

const getShopApproveUrl = (shopId) =>
  `${API_BASE_URL}/central/shops/${shopId}/approve/`;

const getShopRejectUrl = (shopId) =>
  `${API_BASE_URL}/central/shops/${shopId}/reject/`;

const getShopSuspendUrl = (shopId) =>
  `${API_BASE_URL}/central/shops/${shopId}/suspend/`;

const getShopActivateUrl = (shopId) =>
  `${API_BASE_URL}/central/shops/${shopId}/activate/`;

export const CentralShopsView = ({ glassStyle }) => {
  const [shops, setShops] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedShop, setSelectedShop] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [rejectReason, setRejectReason] = useState("");
  const [suspendReason, setSuspendReason] = useState("");

  const [showRejectForm, setShowRejectForm] = useState(false);
  const [showSuspendForm, setShowSuspendForm] = useState(false);

  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";

  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";

  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";
  const bgCard = isLight ? "bg-slate-950/5" : "bg-white/5";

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
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    };
  };

  const fetchShops = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(CENTRAL_SHOPS_LIST_URL, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            data.message ||
            "خطا در دریافت لیست فروشگاه‌ها"
        );
      }

      setShops(Array.isArray(data.results) ? data.results : []);
    } catch (error) {
      console.error("Fetch central shops error:", error);

      setError(error.message || "دریافت لیست فروشگاه‌ها با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  };

  const fetchShopDetails = async (shopId) => {
    try {
      setDetailsLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(getShopDetailsUrl(shopId), {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            data.message ||
            "خطا در دریافت جزئیات فروشگاه"
        );
      }

      setSelectedShop(data.shop);
    } catch (error) {
      console.error("Fetch shop details error:", error);

      setActionError(error.message || "دریافت جزئیات فروشگاه با خطا مواجه شد.");
    } finally {
      setDetailsLoading(false);
    }
  };

  useEffect(() => {
    fetchShops();
  }, []);

  const filteredShops = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return shops.filter((shop) => {
      const matchesSearch =
        shop.name?.toLowerCase().includes(search) ||
        shop.owner_name?.toLowerCase().includes(search) ||
        shop.business_license_number?.includes(search) ||
        shop.phone?.includes(search) ||
        shop.owner_phone?.includes(search) ||
        shop.guild_category?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" || shop.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [shops, searchTerm, statusFilter]);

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

      default:
        return {
          label: status || "نامشخص",
          icon: AlertTriangle,
          className: "bg-slate-500/10 text-slate-600 border-slate-500/25",
        };
    }
  };

  const performShopAction = async (action, url, payload = {}) => {
    if (!selectedShop) {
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            data.message ||
            `عملیات ${action} با خطا مواجه شد.`
        );
      }

      setActionSuccess(data.message || "عملیات با موفقیت انجام شد.");

      await fetchShops();

      await fetchShopDetails(selectedShop.id);
    } catch (error) {
      console.error(`Shop ${action} error:`, error);

      setActionError(error.message || "عملیات با خطا مواجه شد.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveShop = async () => {
    await performShopAction("approve", getShopApproveUrl(selectedShop.id));
  };

  const handleRejectShop = async () => {
    const reason = rejectReason.trim();

    if (!reason) {
      setActionError("لطفاً دلیل رد فروشگاه را وارد کنید.");
      return;
    }

    await performShopAction("reject", getShopRejectUrl(selectedShop.id), {
      reason,
    });

    setRejectReason("");
    setShowRejectForm(false);
  };

  const handleSuspendShop = async () => {
    const reason = suspendReason.trim();

    if (!reason) {
      setActionError("لطفاً دلیل تعلیق فروشگاه را وارد کنید.");
      return;
    }

    await performShopAction("suspend", getShopSuspendUrl(selectedShop.id), {
      reason,
    });

    setSuspendReason("");
    setShowSuspendForm(false);
  };

  const handleActivateShop = async () => {
    await performShopAction("activate", getShopActivateUrl(selectedShop.id));
  };

  const closeShopModal = () => {
    if (actionLoading) {
      return;
    }

    setSelectedShop(null);
    setActionError("");
    setActionSuccess("");
    setRejectReason("");
    setSuspendReason("");
    setShowRejectForm(false);
    setShowSuspendForm(false);
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
            مدیریت فروشگاه‌ها و شعب
          </h2>

          <p className={`text-xs ${textTertiary}`}>
            بررسی، مدیریت و نظارت بر وضعیت فروشگاه‌های ثبت‌شده در سامانه
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-blue-600 font-bold">
          <span>تعداد کل فروشگاه‌ها:</span>

          <span
            className={`${bgBadge} px-2.5 py-1 rounded-lg font-bold font-english ${textPrimary}`}
          >
            {shops.length} فروشگاه
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-6 relative flex items-center">
          <input
            type="text"
            placeholder="جستجو بر اساس نام فروشگاه، نماینده، جواز کسب، تلفن..."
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
              label: "همه فروشگاه‌ها",
            },
            {
              id: "PENDING",
              label: "در انتظار بررسی",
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

      {loading && (
        <div className={`py-12 text-center ${textTertiary} text-sm`}>
          در حال دریافت لیست فروشگاه‌ها...
        </div>
      )}

      {!loading && error && (
        <div className="py-12 text-center text-rose-500 text-sm">{error}</div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredShops.length > 0 ? (
            filteredShops.map((shop) => {
              const statusInfo = getStatusInfo(shop.status);
              const StatusIcon = statusInfo.icon;

              return (
                <LiquidGlass
                  key={shop.id}
                  glassStyle={glassStyle}
                  className="p-5 flex flex-col justify-between bg-[#F7F7F7]! shadow-none! hover:scale-[1.02] active:scale-[0.99] transition-all cursor-pointer"
                  onClick={() => {
                    setSelectedShop(shop);
                    fetchShopDetails(shop.id);
                  }}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${textTertiary} font-english`}>
                        شعبه #{shop.id}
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
                        {shop.name}
                      </h3>

                      <p className="text-xs text-[#0D6FFF] font-semibold flex items-center gap-1">
                        <User size={11} />

                        {shop.owner_name || "نماینده ثبت نشده"}
                      </p>
                    </div>

                    <div
                      className={`p-3 rounded-xl ${bgCard} border ${borderClass} space-y-2 text-xs`}
                    >
                      <div className="flex justify-between gap-3">
                        <span className={textSecondary}>تلفن فروشگاه:</span>

                        <span
                          className={`${textPrimary} font-semibold font-english`}
                        >
                          {shop.phone || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className={textSecondary}>دسته‌بندی:</span>

                        <span className={`${textPrimary} font-semibold`}>
                          {shop.guild_category || "-"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className={textSecondary}>شماره جواز:</span>

                        <span
                          className={`${textPrimary} font-semibold font-english`}
                        >
                          {shop.business_license_number || "-"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className={textSecondary}>
                          تاریخ ثبت فروشگاه:
                        </span>

                        <span
                          className={`${textPrimary} font-bold font-english`}
                        >
                          {shop.created_at
                            ? new Date(shop.created_at).toLocaleDateString(
                                "fa-IR"
                              )
                            : "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-indigo-500/10 flex justify-between items-center text-xs text-indigo-500 font-bold group">
                    <span>مشاهده پرونده کامل فروشگاه</span>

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
              هیچ فروشگاهی با این مشخصات پیدا نشد.
            </div>
          )}
        </div>
      )}

      {selectedShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/5 backdrop-blur-xs">
          <div
            style={{
              backdropFilter: "blur(40px) saturate(185%)",
              WebkitBackdropFilter: "blur(40px) saturate(185%)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow: "0 25px 80px rgba(0,0,0,0.6)",
            }}
            className="relative w-full max-w-4xl max-h-[88vh] overflow-hidden rounded-[36px] bg-white flex flex-col text-white"
          >
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/20">
                  <Building size={22} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedShop.name}
                  </h3>

                  <p className="text-xs text-slate-500">
                    پرونده فروشگاه #{selectedShop.id}
                  </p>
                </div>
              </div>

              <button
                onClick={closeShopModal}
                className="w-10 h-10 rounded-full hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-600 hover:text-slate-500 transition-all active:scale-95 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="px-6 pb-4 bg-[#F7F7F7]! border-b border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar">
              <div className="py-3.5 px-4 text-xs font-semibold border-b-2 border-[#0088FF] text-[#0088FF]">
                اطلاعات فروشگاه
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
              {detailsLoading ? (
                <div className="py-12 text-center text-slate-500 text-sm">
                  در حال دریافت جزئیات فروشگاه...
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                        <User size={16} className="text-indigo-600" />
                        اطلاعات نماینده فروشگاه
                      </h4>

                      <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-white/5 space-y-3.5 text-xs sm:text-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">نام نماینده:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedShop.owner_name || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">شماره تماس:</span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedShop.owner_phone || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">
                            شماره حساب مشتری:
                          </span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedShop.account_number || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">
                            شماره شبا مشتری:
                          </span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedShop.iban || "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                        <Building size={16} className="text-indigo-600" />
                        اطلاعات ثبتی فروشگاه
                      </h4>

                      <div className="p-4 rounded-2xl bg-[#F7F7F7]! border border-white/5 space-y-3.5 text-xs sm:text-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">نام تجاری:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedShop.name || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">
                            شماره جواز کسب:
                          </span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedShop.business_license_number || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">دسته‌بندی صنف:</span>

                          <span className="text-slate-900 font-medium">
                            {selectedShop.guild_category || "-"}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4">
                          <span className="text-slate-600">تلفن فروشگاه:</span>

                          <span className="text-slate-900 font-medium font-english">
                            {selectedShop.phone || "-"}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-black/20 flex flex-col gap-1.5">
                          <span className="text-slate-600">آدرس فروشگاه:</span>

                          <span className="text-slate-900 text-xs leading-relaxed">
                            {selectedShop.address || "-"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 space-y-4 pt-2">
                      <h4 className="text-sm font-bold text-[#0f172b] flex items-center gap-2">
                        <ShieldCheck size={16} className="text-indigo-600" />
                        وضعیت نظارت دفتر مرکزی
                      </h4>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="p-3.5 rounded-2xl bg-[#F7F7F7]! border border-white/5 text-center">
                          <span className="text-[10px] text-slate-600 block mb-1">
                            وضعیت فعلی
                          </span>

                          <span className="text-sm font-bold text-blue-700">
                            {getStatusInfo(selectedShop.status).label}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-[#F7F7F7]! border border-white/5 text-center">
                          <span className="text-[10px] text-slate-600 block mb-1">
                            تاریخ ثبت
                          </span>

                          <span className="text-sm font-bold font-english text-blue-700">
                            {selectedShop.created_at
                              ? new Date(
                                  selectedShop.created_at
                                ).toLocaleDateString("fa-IR")
                              : "-"}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-[#F7F7F7]! border border-white/5 text-center">
                          <span className="text-[10px] text-slate-600 block mb-1">
                            بررسی‌کننده
                          </span>

                          <span className="text-sm font-bold text-blue-700">
                            {selectedShop.reviewed_by_name || "بررسی نشده"}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-[#F7F7F7]! border border-white/5 text-center">
                          <span className="text-[10px] text-slate-600 block mb-1">
                            تاریخ بررسی
                          </span>

                          <span className="text-sm font-bold font-english text-blue-700">
                            {selectedShop.reviewed_at
                              ? new Date(
                                  selectedShop.reviewed_at
                                ).toLocaleDateString("fa-IR")
                              : "-"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {showRejectForm && (
                    <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 space-y-3">
                      <label className="text-xs font-bold text-red-600">
                        دلیل رد درخواست فروشگاه
                      </label>

                      <textarea
                        value={rejectReason}
                        onChange={(event) =>
                          setRejectReason(event.target.value)
                        }
                        placeholder="دلیل رد درخواست را وارد کنید..."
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
                          onClick={handleRejectShop}
                          disabled={actionLoading}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                        >
                          {actionLoading
                            ? "در حال ارسال..."
                            : "تأیید رد فروشگاه"}
                        </button>
                      </div>
                    </div>
                  )}

                  {showSuspendForm && (
                    <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/20 space-y-3">
                      <label className="text-xs font-bold text-orange-600">
                        دلیل تعلیق فروشگاه
                      </label>

                      <textarea
                        value={suspendReason}
                        onChange={(event) =>
                          setSuspendReason(event.target.value)
                        }
                        placeholder="دلیل تعلیق فروشگاه را وارد کنید..."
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
                          onClick={handleSuspendShop}
                          disabled={actionLoading}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 cursor-pointer"
                        >
                          {actionLoading
                            ? "در حال ارسال..."
                            : "تأیید تعلیق فروشگاه"}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-6 border-t border-white/10 bg-[#F7F7F7]! flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                {selectedShop.status === "PENDING" && (
                  <>
                    <button
                      onClick={handleApproveShop}
                      disabled={actionLoading}
                      className="flex-1 min-w-40 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer"
                    >
                      {actionLoading ? "در حال پردازش..." : "تأیید فروشگاه"}
                    </button>

                    <button
                      onClick={() => {
                        setShowRejectForm(true);
                        setShowSuspendForm(false);
                        setActionError("");
                        setActionSuccess("");
                      }}
                      disabled={actionLoading}
                      className="flex-1 min-w-40 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer"
                    >
                      رد درخواست فروشگاه
                    </button>
                  </>
                )}

                {selectedShop.status === "APPROVED" && (
                  <button
                    onClick={() => {
                      setShowSuspendForm(true);
                      setShowRejectForm(false);
                      setActionError("");
                      setActionSuccess("");
                    }}
                    disabled={actionLoading}
                    className="flex-1 min-w-40 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer"
                  >
                    تعلیق فروشگاه
                  </button>
                )}

                {selectedShop.status === "SUSPENDED" && (
                  <button
                    onClick={handleActivateShop}
                    disabled={actionLoading}
                    className="flex-1 min-w-40 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={15} />

                    {actionLoading
                      ? "در حال فعال‌سازی..."
                      : "فعال‌سازی مجدد فروشگاه"}
                  </button>
                )}

                {selectedShop.status === "REJECTED" && (
                  <button
                    onClick={() => {
                      setShowRejectForm(true);
                      setShowSuspendForm(false);
                      setActionError("");
                      setActionSuccess("");
                    }}
                    disabled={actionLoading}
                    className="flex-1 min-w-40 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer"
                  >
                    بررسی مجدد درخواست
                  </button>
                )}

                <button
                  onClick={closeShopModal}
                  disabled={actionLoading}
                  className="bg-[#0D6FFF] hover:bg-blue-600 disabled:opacity-50 text-white font-semibold text-xs px-6 py-3 rounded-2xl text-center transition-all active:scale-95 cursor-pointer shadow-lg shadow-indigo-500/15"
                >
                  بستن پرونده
                </button>
              </div>

              <span className="text-xs text-blue-600 leading-relaxed">
                عملیات مدیریتی فروشگاه فقط توسط کاربران مجاز دفتر مرکزی انجام
                می‌شود.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CentralShopsView;
