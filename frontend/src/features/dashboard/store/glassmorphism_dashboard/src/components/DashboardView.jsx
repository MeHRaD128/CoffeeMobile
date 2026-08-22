import React, { useEffect, useState } from "react";
import {
  Sparkles,
  TrendingUp,
  Wallet,
  Users,
  AlertCircle,
  CheckCircle,
  Clock,
  ChevronLeft,
  Smartphone,
  PlusCircle,
  FileSpreadsheet,
  HelpCircle,
  Percent,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";
import { apiFetch } from "@/lib/apiFetch";

const formatMoney = (amount) => {
  const numericAmount = Number(amount || 0);

  return `${numericAmount.toLocaleString("fa-IR")} تومان`;
};

const formatDate = (date) => {
  if (!date) {
    return "-";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("fa-IR");
};

const getActivityType = (status) => {
  switch (status) {
    case "paid":
      return "success";

    case "overdue":
      return "error";

    case "pending":
    default:
      return "pending";
  }
};

export const DashboardView = ({ glassStyle, USERNAME, setActiveView }) => {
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

  const [stats, setStats] = useState({
    todaySales: "0 تومان",
    activeInstallments: "0 طرح فعال",
    overduePayments: "0 پرونده دیرکرد",
    walletBalance: "38,450,000 تومان",
  });

  const [recentActivities, setRecentActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [simulatedTime, setSimulatedTime] = useState("هم‌اکنون");

  const getAccessToken = () => {
    if (typeof window === "undefined") {
      return null;
    }

    return localStorage.getItem("access_token");
  };

  const fetchDashboardData = async () => {
    const accessToken = getAccessToken();

    if (!accessToken) {
      setError("توکن ورود پیدا نشد.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(`/api/v1/sales/stats-dashboard/`, {
        method: "GET",
      });

      if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
          // `خطا در دریافت اطلاعات داشبورد: ${response.status} ${errorText}`
          `لطفا اطلاعات فروشگاه خود را تکمیل کنید یا فرایند احراز هویت رو بررسی نمایید`
        );
      }

      const data = await response.json();

      const backendStats = data.stats || {};
      const backendActivities = Array.isArray(data.recent_activities)
        ? data.recent_activities
        : [];

      setStats((previousStats) => ({
        ...previousStats,

        todaySales: formatMoney(backendStats.today_sales),

        activeInstallments: `${Number(
          backendStats.active_installments || 0
        ).toLocaleString("fa-IR")} طرح فعال`,

        overduePayments: `${Number(
          backendStats.overdue_payments || 0
        ).toLocaleString("fa-IR")} پرونده دیرکرد`,
      }));

      const formattedActivities = backendActivities.map((activity) => ({
        id: activity.id,

        name: activity.customer_name || "مشتری",

        phone: activity.product_name || "محصول ثبت نشده",

        date: formatDate(activity.date),

        amount: `${formatMoney(activity.amount)} ${activity.description || ""}`,

        status: activity.status_label || activity.status || "نامشخص",

        type: getActivityType(activity.status),
      }));

      setRecentActivities(formattedActivities);

      setSimulatedTime("به‌روز شده همین الان");
    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(err.message || "خطا در دریافت اطلاعات داشبورد.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleRefreshStats = () => {
    fetchDashboardData();
  };

  return (
    <div dir="rtl" className="space-y-6">
      {" "}
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 sm:p-8 bg-[#F7F7F7]! shadow-none! relative"
      >
        {" "}
        <div className="flex flex-row justify-between mb-5">
          {" "}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eaeaeb] border border-blue-500/30 px-3.5 py-3 text-xs font-semibold text-[#0D6FFF]">
            سیستم مدیریت هوشمند کافه قسطی{" "}
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-full border ${borderClass} ${bgBadge} px-3 py-3 text-xs text-[#0D6FFF] backdrop-blur-md`}
          >
            <Sparkles
              size={12}
              className="animate-spin"
              style={{ animationDuration: "3s" }}
            />

            <span>نسخه تحت وب visionOS 2.0</span>
          </div>
        </div>
        <div className="max-w-6xl space-y-4">
          <h1
            className={`text-2xl sm:text-3xl lg:text-5xl font-bold tracking-tight leading-tight ${textPrimary}`}
          >
            خوش آمدید، {USERNAME} عزیز!{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-l from-indigo-500 via-purple-500 to-pink-500">
              کافه‌قسطی
            </span>{" "}
            در دستان شماست
          </h1>

          <p
            className={`text-sm sm:text-base ${textSecondary} max-w-2xl leading-relaxed`}
          >
            مدیریت آسان مشتریان، صدور هوشمند فاکتورهای اقساطی، احراز هویت
            یکپارچه و سیستم اعتبارسنجی مدارک در یک محیط شیشه‌ای و سه بعدی الهام
            گرفته از اپل ویژن پرو.
          </p>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveView("erp")}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#0D6FFF] hover:bg-blue-600 text-white font-semibold text-sm px-5 py-3 shadow-lg active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <PlusCircle size={18} />
              ثبت اقساط و فاکتور جدید
            </button>

            <button
              onClick={() => setActiveView("commerce")}
              className={`flex items-center justify-center gap-2 rounded-2xl ${bgBadge} bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC] ${textPrimary} border ${borderClass} text-sm px-5 py-3 active:scale-95 transition-all duration-200 cursor-pointer`}
            >
              <Smartphone size={18} className="text-indigo-500" />
              کاتالوگ گوشی‌ها
            </button>
          </div>
        </div>
        <div className="absolute -left-12 -bottom-12 w-44 h-44 rounded-full bg-linear-to-tr from-indigo-500/10 to-purple-500/20 blur-xl pointer-events-none" />
      </LiquidGlass>
      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <LiquidGlass
          glassStyle={glassStyle}
          className="p-5 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className={`text-xs ${textTertiary}`}>
                کیف پول شعبه (تضمین)
              </span>

              <h3
                className={`text-xl sm:text-2xl font-bold ${textPrimary} tracking-tight`}
              >
                {stats.walletBalance}
              </h3>

              <p className="text-[11px] text-emerald-500 flex items-center gap-1 font-semibold">
                <TrendingUp size={12} />
                +12% افزایش کارمزد
              </p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-500 border border-indigo-500/30">
              <Wallet size={22} />
            </div>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className="p-5 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className={`text-xs ${textTertiary}`}>
                فروش و اقساط امروز
              </span>

              <h3
                className={`text-xl sm:text-2xl font-bold ${textPrimary} tracking-tight`}
              >
                {stats.todaySales}
              </h3>

              <p
                className="text-[11px] text-indigo-500 cursor-pointer hover:underline font-semibold"
                onClick={handleRefreshStats}
              >
                {simulatedTime} • بروزرسانی
              </p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-500 border border-purple-500/30">
              <TrendingUp size={22} />
            </div>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className="p-5 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className={`text-xs ${textTertiary}`}>
                قراردادهای اقساطی فعال
              </span>

              <h3
                className={`text-xl sm:text-2xl font-bold ${textPrimary} tracking-tight`}
              >
                {stats.activeInstallments}
              </h3>

              <p className={`text-[11px] ${textSecondary}`}>
                94% خوش‌حساب با تسویه منظم
              </p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-500 border border-emerald-500/30">
              <Users size={22} />
            </div>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className="p-5 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <span className={`text-xs ${textTertiary}`}>
                هشدارهای سررسید و دیرکرد
              </span>

              <h3 className="text-xl sm:text-2xl font-bold text-rose-500 tracking-tight">
                {stats.overduePayments}
              </h3>

              <p className="text-[11px] text-rose-500 flex items-center gap-1 font-semibold">
                <AlertCircle size={11} />
                نیازمند تماس تلفنی فوری
              </p>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 flex items-center justify-center text-rose-500 border border-rose-500/30">
              <AlertCircle size={22} />
            </div>
          </div>
        </LiquidGlass>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <LiquidGlass
          glassStyle={glassStyle}
          className="lg:col-span-2 p-6 flex flex-col justify-between bg-[#F7F7F7]! shadow-none!"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className={`text-lg font-bold ${textPrimary}`}>
                  جریان درآمد و بازگشت اقساط
                </h3>

                <p className={`text-xs ${textTertiary}`}>
                  نمودار مقایسه‌ای پیش‌بینی بازگشت سرمایه در ۶ ماه آینده
                </p>
              </div>

              <div className="flex gap-2 text-[11px]">
                <span className="flex items-center gap-1 text-emerald-500 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                  وصول شده
                </span>

                <span className="flex items-center gap-1 text-indigo-500 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                  پیش‌بینی سررسید
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-end justify-between h-48 gap-3 sm:gap-6 px-2">
              {[
                { month: "فروردین", col1: 35, col2: 50 },
                { month: "اردیبهشت", col1: 55, col2: 70 },
                { month: "خرداد", col1: 45, col2: 80 },
                { month: "تیر", col1: 75, col2: 90 },
                { month: "مرداد", col1: 95, col2: 100 },
                { month: "شهریور", col1: 85, col2: 120 },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end group"
                >
                  <div className="w-full flex items-end justify-center gap-1 h-[80%]">
                    <div
                      className="w-3 sm:w-4 rounded-t-lg bg-linear-to-t from-emerald-500/45 to-emerald-500 relative group-hover:scale-y-105 transition-transform duration-300"
                      style={{ height: `${(item.col1 / 120) * 100}%` }}
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                        {item.col1}M
                      </div>
                    </div>

                    <div
                      className="w-3 sm:w-4 rounded-t-lg bg-linear-to-t from-indigo-500/45 to-indigo-500 relative group-hover:scale-y-105 transition-transform duration-300"
                      style={{ height: `${(item.col2 / 120) * 100}%` }}
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                        {item.col2}M
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] ${textTertiary} group-hover:${textPrimary} transition-colors mt-1`}
                  >
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`mt-6 pt-4 border-t ${borderClass} flex items-center justify-between text-xs ${textSecondary}`}
          >
            <span>
              مجموع ارزش کل قراردادهای در جریان:{" "}
              <strong className={`${textPrimary} font-semibold font-english`}>
                1,840,000,000 تومان
              </strong>
            </span>

            <button
              onClick={() => setActiveView("crm")}
              className="flex items-center gap-1 text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer font-bold"
            >
              مشاهده لیست اقساط
              <ChevronLeft size={14} />
            </button>
          </div>
        </LiquidGlass>

        <LiquidGlass
          glassStyle={glassStyle}
          className="p-6 flex flex-col justify-between bg-[#F7F7F7]! shadow-none!"
        >
          <div>
            <h3 className={`text-lg font-bold ${textPrimary} mb-4`}>
              دسترسی و ابزارها
            </h3>

            <p className={`text-xs ${textTertiary} mb-6`}>
              ابزارهای پرکاربرد پیشخوان فروشگاه جهت افزایش سرعت کار
            </p>

            <div className="space-y-3">
              <button
                onClick={() => setActiveView("erp")}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border ${borderClass} ${bgBadge} hover:bg-indigo-500/10 ${textPrimary} transition-all text-right group cursor-pointer`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-500">
                    <Percent size={16} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">ماشین حساب اقساط</h4>

                    <p className={`text-[11px] ${textQuaternary}`}>
                      محاسبه سریع درصد کارمزد و مبلغ هر ماه
                    </p>
                  </div>
                </div>

                <ChevronLeft
                  size={16}
                  className={`${textQuaternary} group-hover:text-indigo-500 group-hover:-translate-x-1 transition-all`}
                />
              </button>

              <button
                onClick={() => setActiveView("crm")}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border ${borderClass} ${bgBadge} hover:bg-emerald-500/10 ${textPrimary} transition-all text-right group cursor-pointer`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                    <FileSpreadsheet size={16} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      لیست پرونده‌های مشتریان
                    </h4>

                    <p className={`text-[11px] ${textQuaternary}`}>
                      جستجو و پیگیری وضعیت مدارک ارسالی
                    </p>
                  </div>
                </div>

                <ChevronLeft
                  size={16}
                  className={`${textQuaternary} group-hover:text-emerald-500 group-hover:-translate-x-1 transition-all`}
                />
              </button>

              <button
                onClick={() => setActiveView("ticketing")}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border ${borderClass} ${bgBadge} hover:bg-pink-500/10 ${textPrimary} transition-all text-right group cursor-pointer`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-pink-500/20 flex items-center justify-center text-pink-500">
                    <HelpCircle size={16} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      پشتیبانی و ثبت تیکت
                    </h4>

                    <p className={`text-[11px] ${textQuaternary}`}>
                      ارتباط با کارشناسان مالی کافه قسطی
                    </p>
                  </div>
                </div>

                <ChevronLeft
                  size={16}
                  className={`${textQuaternary} group-hover:text-pink-500 group-hover:-translate-x-1 transition-all`}
                />
              </button>
            </div>
          </div>

          <div
            className={`mt-6 pt-4 border-t ${borderClass} text-center text-xs text-indigo-500 font-semibold`}
          >
            <span>شماره پشتیبانی شعب کافه قسطی: ۰۲۱-۹۱۰۰۸۰۰</span>
          </div>
        </LiquidGlass>
      </div>
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h3 className={`text-lg font-bold ${textPrimary}`}>
              آخرین فعالیت‌ها و پرداخت‌های اخیر
            </h3>

            <p className={`text-xs ${textTertiary}`}>
              لیست تراکنش‌ها و پرونده‌هایی که اخیراً تغییر وضعیت داشته‌اند
            </p>
          </div>

          <button
            onClick={() => setActiveView("crm")}
            className={`text-xs text-white ${bgBadge} bg-[#0D6FFF]! hover:bg-blue-600! ${textPrimary} border ${borderClass} px-4 py-3 rounded-xl transition-all self-start cursor-pointer font-bold`}
          >
            مشاهده همه تراکنش‌ها
          </button>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className={`border-b ${borderClass} text-xs ${textTertiary}`}>
                <th className="pb-3 font-semibold">مشتری</th>
                <th className="pb-3 font-semibold">دستگاه خریده شده</th>
                <th className="pb-3 font-semibold">تاریخ</th>
                <th className="pb-3 font-semibold">مبلغ و شرح</th>
                <th className="pb-3 font-semibold text-center">وضعیت</th>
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
                  <td
                    colSpan={6}
                    className={`py-8 text-center ${textTertiary}`}
                  >
                    در حال دریافت اطلاعات...
                  </td>
                </tr>
              ) : recentActivities.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className={`py-8 text-center ${textTertiary}`}
                  >
                    هنوز فعالیتی ثبت نشده است.
                  </td>
                </tr>
              ) : (
                recentActivities.map((activity) => (
                  <tr
                    key={activity.id}
                    className="hover:bg-indigo-500/5 transition-colors"
                  >
                    <td className="py-4">
                      <div className={`font-semibold ${textPrimary}`}>
                        {activity.name}
                      </div>
                    </td>

                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <Smartphone size={15} className="text-indigo-500" />

                        <span
                          className={`${textSecondary} font-english text-xs`}
                        >
                          {activity.phone}
                        </span>
                      </div>
                    </td>

                    <td className={`py-4 ${textTertiary} text-xs`}>
                      {activity.date}
                    </td>

                    <td
                      className={`py-4 font-semibold ${textPrimary} font-english text-xs`}
                    >
                      {activity.amount}
                    </td>

                    <td className="py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          activity.type === "success"
                            ? "bg-emerald-500/15 text-emerald-600 border border-emerald-500/20"
                            : activity.type === "pending"
                            ? "bg-amber-500/15 text-amber-600 border border-amber-500/20"
                            : "bg-rose-500/15 text-rose-600 border border-rose-500/20"
                        }`}
                      >
                        {activity.type === "success" && (
                          <CheckCircle size={12} />
                        )}

                        {activity.type === "pending" && <Clock size={12} />}

                        {activity.type === "error" && <AlertCircle size={12} />}

                        {activity.status}
                      </span>
                    </td>

                    <td className="py-4 text-left">
                      <button
                        onClick={() => setActiveView("crm")}
                        className="text-xs text-[#0D6FFF] hover:text-blue-600 hover:underline cursor-pointer font-bold"
                      >
                        مشاهده پرونده
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </LiquidGlass>
    </div>
  );
};

export default DashboardView;
