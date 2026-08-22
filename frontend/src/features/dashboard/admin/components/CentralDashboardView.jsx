"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Store,
  Users,
  FileCheck,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  ChevronLeft,
  RefreshCcw,
  Wallet,
  Ban,
} from "lucide-react";
import { LiquidGlass } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlass";
import { apiFetch } from "@/lib/apiFetch";

const DASHBOARD_ENDPOINT = "/api/v1/central/dashboard/";

const EMPTY_STATS = {
  shops: {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    suspended: 0,
  },
  customers: {
    total: 0,
    pending: 0,
    document_review: 0,
    credit_review: 0,
    approved: 0,
    blocked: 0,
    suspended: 0,
  },
  documents: {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  },
  credit_profiles: {
    total: 0,
    pending: 0,
  },
  sales: {
    total: 0,
    total_amount: 0,
    today_amount: 0,
  },
  installments: {
    total: 0,
    paid: 0,
    unpaid: 0,
    overdue: 0,
  },
};

const formatNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number) ? number.toLocaleString("fa-IR") : "۰";
};

const formatMoney = (value) => {
  const number = Number(value);

  return `${
    Number.isFinite(number) ? number.toLocaleString("fa-IR") : "۰"
  } تومان`;
};

const mergeStatsWithDefaults = (stats = {}) => ({
  shops: {
    ...EMPTY_STATS.shops,
    ...(stats.shops || {}),
  },
  customers: {
    ...EMPTY_STATS.customers,
    ...(stats.customers || {}),
  },
  documents: {
    ...EMPTY_STATS.documents,
    ...(stats.documents || {}),
  },
  credit_profiles: {
    ...EMPTY_STATS.credit_profiles,
    ...(stats.credit_profiles || {}),
  },
  sales: {
    ...EMPTY_STATS.sales,
    ...(stats.sales || {}),
  },
  installments: {
    ...EMPTY_STATS.installments,
    ...(stats.installments || {}),
  },
});

const getBackendErrorMessage = async (response) => {
  try {
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const errorData = await response.json();

      if (typeof errorData === "string") {
        return errorData;
      }

      if (errorData?.detail) {
        return errorData.detail;
      }

      if (errorData?.error) {
        return errorData.error;
      }

      if (errorData && typeof errorData === "object") {
        return Object.entries(errorData)
          .map(([field, messages]) => {
            const message = Array.isArray(messages)
              ? messages.join("، ")
              : String(messages);

            return `${field}: ${message}`;
          })
          .join(" | ");
      }
    }

    const text = await response.text();

    return text || `خطای سرور با کد ${response.status}`;
  } catch {
    return `خطا در دریافت اطلاعات از سرور. کد خطا: ${response.status}`;
  }
};

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
  iconBg,
  textPrimary,
  textSecondary,
  textTertiary,
  glassStyle,
}) => {
  return (
    <LiquidGlass
      glassStyle={glassStyle}
      className="p-5 bg-[#F7F7F7]! shadow-none!"
    >
      {" "}
      <div className="flex items-center justify-between gap-4">
        {" "}
        <div className="space-y-2 min-w-0">
          <span className={`text-xs ${textTertiary}`}>{title} </span>

          <h3
            className={`text-2xl font-bold ${textPrimary} tracking-tight wrap-break-word`}
          >
            {value}
          </h3>

          {description && (
            <p className={`text-[11px] ${textSecondary}`}>{description}</p>
          )}
        </div>
        <div
          className={`w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center ${iconClass} border border-current/20 shrink-0`}
        >
          <Icon size={22} />
        </div>
      </div>
    </LiquidGlass>
  );
};

export const CentralDashboardView = ({
  glassStyle,
  USERNAME,
  setActiveView,
}) => {
  const isLight =
    glassStyle?.theme === "light" ||
    glassStyle?.theme === "white_light" ||
    glassStyle?.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";

  const textSecondary = isLight ? "text-slate-600" : "text-white/70";

  const textTertiary = isLight ? "text-slate-500" : "text-white/50";

  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";

  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("هم‌اکنون");

  const mountedRef = useRef(false);
  const fetchingRef = useRef(false);
  const controllerRef = useRef(null);

  const fetchDashboardData = useCallback(async ({ manual = false } = {}) => {
    if (!mountedRef.current) {
      return;
    }

    if (fetchingRef.current) {
      return;
    }

    fetchingRef.current = true;

    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;

    try {
      setLoading(true);

      if (manual) {
        setError("");
      }

      const response = await apiFetch(DASHBOARD_ENDPOINT, {
        method: "GET",
        signal: controller.signal,
      });

      if (!response.ok) {
        const message = await getBackendErrorMessage(response);

        throw new Error(message);
      }

      const data = await response.json();

      if (!mountedRef.current || controller.signal.aborted) {
        return;
      }

      setStats(mergeStatsWithDefaults(data?.stats));

      setLastUpdated(
        `آخرین بروزرسانی: ${new Date().toLocaleTimeString("fa-IR", {
          hour: "2-digit",
          minute: "2-digit",
        })}`
      );
    } catch (err) {
      if (err?.name === "AbortError" || controller.signal.aborted) {
        return;
      }

      if (!mountedRef.current) {
        return;
      }

      console.error("Central Dashboard API Error:", err);

      setError(err?.message || "خطا در دریافت اطلاعات داشبورد دفتر مرکزی.");
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }

      fetchingRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    fetchDashboardData();

    return () => {
      mountedRef.current = false;

      controllerRef.current?.abort();

      controllerRef.current = null;

      fetchingRef.current = false;
    };
  }, [fetchDashboardData]);

  const shops = stats?.shops || EMPTY_STATS.shops;

  const customers = stats?.customers || EMPTY_STATS.customers;

  const documents = stats?.documents || EMPTY_STATS.documents;

  const creditProfiles = stats?.credit_profiles || EMPTY_STATS.credit_profiles;

  const sales = stats?.sales || EMPTY_STATS.sales;

  const installments = stats?.installments || EMPTY_STATS.installments;

  const totalPendingActions =
    Number(shops.pending || 0) +
    Number(customers.pending || 0) +
    Number(customers.document_review || 0) +
    Number(customers.credit_review || 0) +
    Number(documents.pending || 0) +
    Number(creditProfiles.pending || 0);

  const totalBlockedOrSuspendedCustomers =
    Number(customers.blocked || 0) + Number(customers.suspended || 0);

  return (
    <div dir="rtl" className="space-y-6">
      {" "}
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 sm:p-8 bg-[#F7F7F7]! shadow-none! relative overflow-hidden"
      >
        {" "}
        <div className="flex flex-row justify-between mb-5 gap-3">
          {" "}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eaeaeb] border border-indigo-500/30 px-3.5 py-3 text-xs font-semibold text-indigo-600">
            مرکز کنترل و نظارت کافه‌قسطی{" "}
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-full border ${borderClass} ${bgBadge} px-3 py-3 text-xs text-indigo-600`}
          >
            <Sparkles
              size={12}
              className="animate-spin"
              style={{
                animationDuration: "3s",
              }}
            />

            <span>پنل مدیریت دفتر مرکزی</span>
          </div>
        </div>
        <div className="max-w-6xl space-y-4">
          <h1
            className={`text-2xl sm:text-3xl lg:text-5xl font-bold tracking-tight leading-tight ${textPrimary}`}
          >
            خوش آمدید، {USERNAME || "مدیر"} عزیز!
          </h1>

          <p
            className={`text-sm sm:text-base ${textSecondary} max-w-3xl leading-relaxed`}
          >
            از این پنل می‌توانید وضعیت فروشگاه‌ها، مشتریان، مدارک،
            اعتبارسنجی‌ها، فروش‌ها و اقساط کل شبکه کافه‌قسطی را مدیریت و نظارت
            کنید.
          </p>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveView("shops")}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-sm px-5 py-3 shadow-lg active:scale-95 transition-all cursor-pointer"
            >
              <Store size={18} />
              مدیریت فروشگاه‌ها
            </button>

            <button
              onClick={() => setActiveView("customers")}
              className={`flex items-center justify-center gap-2 rounded-2xl ${bgBadge} border ${borderClass} ${textPrimary} text-sm px-5 py-3 hover:bg-indigo-500/10 active:scale-95 transition-all cursor-pointer`}
            >
              <Users size={18} className="text-indigo-500" />
              بررسی مشتریان
            </button>

            <button
              onClick={() =>
                fetchDashboardData({
                  manual: true,
                })
              }
              disabled={loading}
              className={`flex items-center justify-center gap-2 rounded-2xl ${bgBadge} border ${borderClass} ${textPrimary} text-sm px-5 py-3 hover:bg-emerald-500/10 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              <RefreshCcw size={17} className={loading ? "animate-spin" : ""} />

              {loading ? "در حال بروزرسانی..." : lastUpdated}
            </button>
          </div>
        </div>
        {/* <div className="absolute -left-12 -bottom-12 w-44 h-44 rounded-full bg-linear-to-tr from-indigo-500/10 to-purple-500/20 blur-xl pointer-events-none" /> */}
      </LiquidGlass>
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-3">
          <AlertTriangle size={18} className="shrink-0" />

          <span>{error}</span>
        </div>
      )}
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-5 bg-amber-500/5! border border-amber-500/20! shadow-none!"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
              <AlertTriangle size={22} />
            </div>

            <div>
              <h3 className={`font-bold ${textPrimary}`}>
                اقدامات نیازمند بررسی
              </h3>

              <p className={`text-xs ${textSecondary} mt-1`}>
                پرونده‌هایی که در حال حاضر نیازمند اقدام دفتر مرکزی هستند
              </p>
            </div>
          </div>

          <div className="text-2xl font-bold text-amber-500">
            {loading && !stats ? "..." : formatNumber(totalPendingActions)}
          </div>
        </div>
      </LiquidGlass>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="کل فروشگاه‌ها"
          value={loading && !stats ? "..." : formatNumber(shops.total)}
          description={`${formatNumber(
            shops.approved
          )} فروشگاه فعال و تایید شده`}
          icon={Store}
          iconClass="text-indigo-500"
          iconBg="bg-indigo-500/15"
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          textTertiary={textTertiary}
          glassStyle={glassStyle}
        />

        <StatCard
          title="کل مشتریان شبکه"
          value={loading && !stats ? "..." : formatNumber(customers.total)}
          description={`${formatNumber(customers.approved)} مشتری تایید شده`}
          icon={Users}
          iconClass="text-emerald-500"
          iconBg="bg-emerald-500/15"
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          textTertiary={textTertiary}
          glassStyle={glassStyle}
        />

        <StatCard
          title="مدارک در انتظار بررسی"
          value={loading && !stats ? "..." : formatNumber(documents.pending)}
          description="نیازمند بررسی کارشناسان"
          icon={FileCheck}
          iconClass="text-amber-500"
          iconBg="bg-amber-500/15"
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          textTertiary={textTertiary}
          glassStyle={glassStyle}
        />

        <StatCard
          title="پرونده‌های اعتباری"
          value={loading && !stats ? "..." : formatNumber(creditProfiles.total)}
          description={`${formatNumber(
            creditProfiles.pending
          )} پرونده در انتظار بررسی`}
          icon={CreditCard}
          iconClass="text-purple-500"
          iconBg="bg-purple-500/15"
          textPrimary={textPrimary}
          textSecondary={textSecondary}
          textTertiary={textTertiary}
          glassStyle={glassStyle}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiquidGlass
          glassStyle={glassStyle}
          className="p-6 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3
                className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
              >
                <Store size={19} className="text-indigo-500" />
                وضعیت فروشگاه‌ها
              </h3>

              <p className={`text-xs ${textTertiary} mt-1`}>
                وضعیت فعالیت فروشگاه‌های شبکه
              </p>
            </div>

            <button
              onClick={() => setActiveView("shops")}
              className="text-xs text-indigo-500 font-bold flex items-center gap-1 cursor-pointer"
            >
              مشاهده همه
              <ChevronLeft size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle size={17} />
                <span className="text-xs font-semibold">تایید شده</span>
              </div>

              <strong className="block text-2xl mt-2 text-emerald-600">
                {formatNumber(shops.approved)}
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 text-amber-600">
                <Clock size={17} />
                <span className="text-xs font-semibold">در انتظار بررسی</span>
              </div>

              <strong className="block text-2xl mt-2 text-amber-600">
                {formatNumber(shops.pending)}
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
              <div className="flex items-center gap-2 text-red-500">
                <XCircle size={17} />
                <span className="text-xs font-semibold">رد شده</span>
              </div>

              <strong className="block text-2xl mt-2 text-red-500">
                {formatNumber(shops.rejected)}
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-slate-500/10 border border-slate-500/20">
              <div className="flex items-center gap-2 text-slate-500">
                <Ban size={17} />
                <span className="text-xs font-semibold">معلق</span>
              </div>

              <strong className="block text-2xl mt-2 text-slate-500">
                {formatNumber(shops.suspended)}
              </strong>
            </div>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className="p-6 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3
                className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
              >
                <Users size={19} className="text-emerald-500" />
                وضعیت مشتریان
              </h3>

              <p className={`text-xs ${textTertiary} mt-1`}>
                چرخه بررسی و تایید مشتریان
              </p>
            </div>

            <button
              onClick={() => setActiveView("customers")}
              className="text-xs text-indigo-500 font-bold flex items-center gap-1 cursor-pointer"
            >
              مدیریت مشتریان
              <ChevronLeft size={14} />
            </button>
          </div>

          <div className="space-y-3">
            <div
              className={`flex items-center justify-between p-3.5 rounded-xl ${bgBadge} border ${borderClass}`}
            >
              <span className={`text-sm ${textSecondary}`}>
                در انتظار بررسی اولیه
              </span>

              <strong className="text-amber-500">
                {formatNumber(customers.pending)}
              </strong>
            </div>

            <div
              className={`flex items-center justify-between p-3.5 rounded-xl ${bgBadge} border ${borderClass}`}
            >
              <span className={`text-sm ${textSecondary}`}>
                در انتظار بررسی مدارک
              </span>

              <strong className="text-orange-500">
                {formatNumber(customers.document_review)}
              </strong>
            </div>

            <div
              className={`flex items-center justify-between p-3.5 rounded-xl ${bgBadge} border ${borderClass}`}
            >
              <span className={`text-sm ${textSecondary}`}>
                در انتظار بررسی اعتبار
              </span>

              <strong className="text-purple-500">
                {formatNumber(customers.credit_review)}
              </strong>
            </div>

            <div
              className={`flex items-center justify-between p-3.5 rounded-xl ${bgBadge} border ${borderClass}`}
            >
              <span className={`text-sm ${textSecondary}`}>تایید شده</span>

              <strong className="text-emerald-500">
                {formatNumber(customers.approved)}
              </strong>
            </div>

            <div
              className={`flex items-center justify-between p-3.5 rounded-xl ${bgBadge} border ${borderClass}`}
            >
              <span className={`text-sm ${textSecondary}`}>مسدود یا معلق</span>

              <strong className="text-red-500">
                {formatNumber(totalBlockedOrSuspendedCustomers)}
              </strong>
            </div>
          </div>
        </LiquidGlass>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <LiquidGlass
          glassStyle={glassStyle}
          className="lg:col-span-2 p-6 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3
                className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}
              >
                <Wallet size={19} className="text-indigo-500" />
                نمای کلی مالی شبکه
              </h3>

              <p className={`text-xs ${textTertiary} mt-1`}>
                وضعیت فروش‌ها و بازگشت اقساط در کل شبکه
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`p-5 rounded-2xl ${bgBadge} border ${borderClass}`}>
              <span className={`text-xs ${textTertiary}`}>تعداد فروش‌ها</span>

              <strong className={`block text-2xl mt-2 ${textPrimary}`}>
                {formatNumber(sales.total)}
              </strong>
            </div>

            <div className={`p-5 rounded-2xl ${bgBadge} border ${borderClass}`}>
              <span className={`text-xs ${textTertiary}`}>ارزش کل فروش‌ها</span>

              <strong className={`block text-lg mt-2 ${textPrimary}`}>
                {formatMoney(sales.total_amount)}
              </strong>
            </div>

            <div className={`p-5 rounded-2xl ${bgBadge} border ${borderClass}`}>
              <span className={`text-xs ${textTertiary}`}>فروش امروز</span>

              <strong className="block text-lg mt-2 text-emerald-600">
                {formatMoney(sales.today_amount)}
              </strong>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-500/10">
              <span className={`text-[11px] ${textTertiary}`}>کل اقساط</span>

              <strong className={`block mt-1 ${textPrimary}`}>
                {formatNumber(installments.total)}
              </strong>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10">
              <span className="text-[11px] text-emerald-600">پرداخت شده</span>

              <strong className="block mt-1 text-emerald-600">
                {formatNumber(installments.paid)}
              </strong>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/10">
              <span className="text-[11px] text-amber-600">پرداخت نشده</span>

              <strong className="block mt-1 text-amber-600">
                {formatNumber(installments.unpaid)}
              </strong>
            </div>

            <div className="p-4 rounded-xl bg-red-500/10">
              <span className="text-[11px] text-red-500">دیرکرد</span>

              <strong className="block mt-1 text-red-500">
                {formatNumber(installments.overdue)}
              </strong>
            </div>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className="p-6 bg-[#F7F7F7]! shadow-none!"
        >
          <h3
            className={`text-lg font-bold ${textPrimary} flex items-center gap-2 mb-6`}
          >
            <FileCheck size={19} className="text-amber-500" />
            وضعیت مدارک
          </h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className={`text-sm ${textSecondary}`}>کل مدارک</span>

              <strong className={textPrimary}>
                {formatNumber(documents.total)}
              </strong>
            </div>

            <div className="flex items-center justify-between">
              <span className={`text-sm ${textSecondary}`}>
                در انتظار بررسی
              </span>

              <strong className="text-amber-500">
                {formatNumber(documents.pending)}
              </strong>
            </div>

            <div className="flex items-center justify-between">
              <span className={`text-sm ${textSecondary}`}>تایید شده</span>

              <strong className="text-emerald-500">
                {formatNumber(documents.approved)}
              </strong>
            </div>

            <div className="flex items-center justify-between">
              <span className={`text-sm ${textSecondary}`}>رد شده</span>

              <strong className="text-red-500">
                {formatNumber(documents.rejected)}
              </strong>
            </div>

            <button
              onClick={() => setActiveView("documents")}
              className="w-full mt-3 py-3 rounded-xl bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              بررسی مدارک
              <ChevronLeft size={14} />
            </button>
          </div>
        </LiquidGlass>
      </div>
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        <div className="mb-5">
          <h3 className={`text-lg font-bold ${textPrimary}`}>
            دسترسی سریع دفتر مرکزی
          </h3>

          <p className={`text-xs ${textTertiary} mt-1`}>
            مهم‌ترین عملیات مدیریتی سیستم
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => setActiveView("shops")}
            className={`p-4 rounded-2xl border ${borderClass} ${bgBadge} hover:bg-indigo-500/10 transition-all text-right cursor-pointer`}
          >
            <Store size={22} className="text-indigo-500 mb-3" />

            <h4 className={`font-bold text-sm ${textPrimary}`}>
              بررسی فروشگاه‌ها
            </h4>

            <p className={`text-[11px] ${textTertiary} mt-1`}>
              تایید، رد یا تعلیق فروشگاه‌ها
            </p>
          </button>

          <button
            onClick={() => setActiveView("customers")}
            className={`p-4 rounded-2xl border ${borderClass} ${bgBadge} hover:bg-emerald-500/10 transition-all text-right cursor-pointer`}
          >
            <Users size={22} className="text-emerald-500 mb-3" />

            <h4 className={`font-bold text-sm ${textPrimary}`}>
              بررسی مشتریان
            </h4>

            <p className={`text-[11px] ${textTertiary} mt-1`}>
              تایید یا مدیریت وضعیت مشتریان
            </p>
          </button>

          <button
            onClick={() => setActiveView("documents")}
            className={`p-4 rounded-2xl border ${borderClass} ${bgBadge} hover:bg-amber-500/10 transition-all text-right cursor-pointer`}
          >
            <FileCheck size={22} className="text-amber-500 mb-3" />

            <h4 className={`font-bold text-sm ${textPrimary}`}>بررسی مدارک</h4>

            <p className={`text-[11px] ${textTertiary} mt-1`}>
              بررسی مدارک هویتی و مالی مشتریان
            </p>
          </button>

          <button
            onClick={() => setActiveView("credit")}
            className={`p-4 rounded-2xl border ${borderClass} ${bgBadge} hover:bg-purple-500/10 transition-all text-right cursor-pointer`}
          >
            <CreditCard size={22} className="text-purple-500 mb-3" />

            <h4 className={`font-bold text-sm ${textPrimary}`}>
              اعتبارسنجی مشتریان
            </h4>

            <p className={`text-[11px] ${textTertiary} mt-1`}>
              بررسی اعتبار و سقف خرید مشتری
            </p>
          </button>
        </div>
      </LiquidGlass>
    </div>
  );
};

export default CentralDashboardView;
