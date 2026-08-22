"use client";
import React, { useState, useEffect } from "react";
import {
  Award,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  Calendar,
  CreditCard,
  Building,
  Star,
  CheckCircle,
  Clock,
  RotateCcw,
  LogOut,
  Monitor,
  Trash2,
  User,
  Shield,
} from "lucide-react";
import axios from "axios";
import { LiquidGlass } from "./LiquidGlass";
import { CompleteProfileForm } from "./complete_profile_form";
import { apiFetch } from "@/lib/apiFetch";

// const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const STATUS_URL = "/api/v1/shops/profile/status/";
// const REFRESH_TOKEN_URL = `${API_BASE_URL}/users/token/refresh/`;
const SESSIONS_URL = "/api/v1/users/devices/";

// const getNewAccessToken = async () => {
//   if (typeof window === "undefined") return null;

//   try {
//     const refreshToken = localStorage.getItem("refresh_token");

//     if (
//       !refreshToken ||
//       refreshToken === "undefined" ||
//       refreshToken === "null"
//     ) {
//       return null;
//     }

//     const response = await axios.post(REFRESH_TOKEN_URL, {
//       refresh: refreshToken,
//     });

//     const newAccessToken = response.data?.access;

//     if (!newAccessToken) {
//       throw new Error("توکن جدید از سرور دریافت نشد.");
//     }

//     localStorage.setItem("access_token", newAccessToken);

//     return newAccessToken;
//   } catch (err) {
//     console.error(
//       "امکان تمدید توکن وجود ندارد:",
//       err.response?.data || err.message
//     );

//     localStorage.removeItem("access_token");
//     localStorage.removeItem("refresh_token");

//     return null;
//   }
// };

// const getStoredAccessToken = () => {
//   if (typeof window === "undefined") return null;

//   const token = localStorage.getItem("access_token");

//   if (!token || token === "undefined" || token === "null") {
//     return null;
//   }

//   return token;
// };

export const ProfileView = ({ glassStyle, USERNAME }) => {
  const [profileData, setProfileData] = useState(null);
  const [statusState, setStatusState] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeSessions, setActiveSessions] = useState([]);
  const [activeTab, setActiveTab] = useState("info");

  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";
  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

  const handleSignOut = () => {
    if (typeof window === "undefined") return;

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    setIsCompleted(false);
    setStatusState(null);
    setProfileData(null);
    setActiveSessions([]);
    setLoading(false);

    window.location.href = "/auth/";
  };

  const fetchActiveSessions = async () => {
    try {
      const response = await apiFetch(SESSIONS_URL);

      if (!response.ok) {
        throw new Error("خطا در دریافت لیست دستگاه‌ها");
      }

      const data = await response.json();

      setActiveSessions(Array.isArray(data) ? data : data?.results || []);
    } catch (error) {
      console.error("خطا در دریافت لیست دستگاه‌های فعال:", error);
    }
  };

  const terminateSession = async (sessionId) => {
    try {
      const response = await apiFetch(`${SESSIONS_URL}${sessionId}/`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("خطا در قطع اتصال دستگاه");
      }

      setActiveSessions((previousSessions) =>
        previousSessions.filter((session) => session.id !== sessionId)
      );
    } catch (error) {
      console.error("خطا در قطع اتصال دستگاه:", error);
    }
  };

  // const sendStatusRequest = async (accessToken) => {
  //   return await axios.get(STATUS_URL, {
  //     headers: {
  //       Authorization: `Bearer ${accessToken}`,
  //     },
  //   });
  // };

  const applyProfileStatus = (data) => {
    /*
     * پاسخ واقعی بک‌اند:
     *
     * {
     *   has_shop: true,
     *   status: "APPROVED",
     *   shop: {...}
     * }
     */

    const hasShop = Boolean(data?.has_shop);
    const status = data?.status || null;
    const shop = data?.shop || null;

    setStatusState(status);

    if (hasShop && shop) {
      setIsCompleted(true);
      setProfileData(shop);
    } else {
      setIsCompleted(false);
      setProfileData(null);
    }
  };

  const fetchProfileStatus = async () => {
    if (typeof window === "undefined") return;

    setLoading(true);

    try {
      const response = await apiFetch(STATUS_URL);

      if (!response.ok) {
        throw new Error("خطا در دریافت وضعیت پروفایل");
      }

      const data = await response.json();

      setStatusState(data.status);

      if (data.has_shop && data.shop) {
        setIsCompleted(true);
        setProfileData(data.shop);
      } else {
        setIsCompleted(false);
        setProfileData(null);
      }

      await fetchActiveSessions();
    } catch (error) {
      console.error("خطا در دریافت وضعیت پروفایل:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileStatus();
  }, []);

  const handleFormSubmit = async (formData) => {
    if (typeof window === "undefined") return;

    setFormLoading(true);
    setError("");

    try {
      const response = await apiFetch("/api/v1/shops/profile/complete/", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            Object.entries(data || {})
              .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
              .join(" | ") ||
            "خطا در ثبت اطلاعات فروشگاه."
        );
      }

      console.log("اطلاعات فروشگاه با موفقیت ثبت شد:", data);

      await fetchProfileStatus();
    } catch (error) {
      console.error("خطا در ثبت اطلاعات فروشگاه:", error);

      setError(error.message || "خطا در ثبت اطلاعات فروشگاه.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!isCompleted) {
    return (
      <div dir="rtl" className="space-y-6">
        <CompleteProfileForm
          glassStyle={glassStyle}
          onSubmit={handleFormSubmit}
          loading={formLoading}
          error={error}
          isLight={isLight}
        />
      </div>
    );
  }

  if (statusState === "PENDING") {
    return (
      <div dir="rtl" className="max-w-2xl mx-auto mt-10">
        <LiquidGlass
          glassStyle={glassStyle}
          className="p-8 text-center space-y-6 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto animate-pulse">
            <Clock size={32} />
          </div>

          <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
            درخواست شما در انتظار تایید است
          </h2>

          <p
            className={`text-sm ${textSecondary} leading-relaxed max-w-md mx-auto`}
          >
            مشخصات فروشگاه شما با موفقیت ثبت شده و در صف بررسی کارشناسان دفتر
            مرکزی قرار دارد. تایید اطلاعات معمولاً کمتر از ۲۴ ساعت زمان می‌برد.
          </p>

          <div
            className={`p-4 rounded-xl ${bgBadge} border ${borderClass} text-xs text-indigo-500 inline-block font-semibold`}
          >
            وضعیت فعلی: معلق (در انتظار بررسی مدارک)
          </div>
        </LiquidGlass>
      </div>
    );
  }

  if (statusState === "REJECTED") {
    return (
      <div dir="rtl" className="max-w-2xl mx-auto mt-10">
        <LiquidGlass
          glassStyle={glassStyle}
          className="p-8 text-center space-y-6 bg-[#F7F7F7]! shadow-none!"
        >
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <AlertTriangle size={32} />
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-red-500">
            درخواست تایید رد شده است
          </h2>

          <p
            className={`text-sm ${textSecondary} leading-relaxed max-w-md mx-auto`}
          >
            متاسفانه اطلاعات یا مدارک ارسالی فروشگاه شما مورد تایید قرار نگرفت.
            لطفاً مشخصات خود را بررسی کرده و مجدداً تلاش کنید.
          </p>

          <button
            onClick={() => setIsCompleted(false)}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all flex items-center gap-2 mx-auto cursor-pointer shadow-lg shadow-indigo-600/15"
          >
            <RotateCcw size={16} />
            ویرایش و ارسال مجدد اطلاعات
          </button>
        </LiquidGlass>
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 sm:p-8 bg-[#F7F7F7]! shadow-none!"
      >
        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-right">
          <div className="relative group">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-0.75 bg-linear-to-tr from-indigo-500 via-purple-600 to-pink-500 shadow-xl shadow-indigo-500/15 overflow-hidden">
              {profileData?.avatar ? (
                <img
                  src={profileData.avatar}
                  alt="Profile Avatar"
                  className="w-full h-full object-cover rounded-full border-2 border-slate-900"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold border-2 border-slate-900">
                  {USERNAME ? USERNAME[0].toUpperCase() : "U"}
                </div>
              )}
            </div>

            <span
              className="absolute bottom-1 right-1 w-6 h-6 bg-emerald-500 border-2 border-black rounded-full flex items-center justify-center text-white text-[10px]"
              title="آنلاین"
            >
              ✓
            </span>
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
                {profileData?.owner_name || `${USERNAME} احمدی`}
              </h2>

              <span className="bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                نماینده فروشگاه
              </span>
            </div>

            <p className={`text-xs sm:text-sm ${textSecondary}`}>
              مدیریت فروشگاه {profileData?.name || "فروشگاه"}
            </p>

            <div
              className={`flex flex-wrap justify-center md:justify-start gap-4 text-xs ${textTertiary} pt-1.5`}
            >
              <span className="flex items-center gap-1">
                <Building size={14} className="text-indigo-500" />
                شناسه فروشگاه: #{profileData?.id || "-"}
              </span>

              <span className="flex items-center gap-1">
                <Calendar size={14} className="text-indigo-500" />
                عضویت از:{" "}
                {profileData?.created_at
                  ? new Date(profileData.created_at).toLocaleDateString("fa-IR")
                  : "-"}
              </span>
            </div>
          </div>

          <div
            className={`${bgBadge} border ${borderClass} p-4 rounded-2xl flex gap-6 text-center`}
          >
            <div>
              <span className={`text-[10px] ${textTertiary} block mb-1`}>
                وضعیت فروشگاه
              </span>

              <span className="text-base font-bold text-emerald-600 flex items-center justify-center gap-1">
                تایید شده
                <CheckCircle size={14} />
              </span>
            </div>

            <div className={`w-px ${borderClass}`} />

            <div>
              <span className={`text-[10px] ${textTertiary} block mb-1`}>
                شناسه
              </span>

              <span className={`text-base font-bold ${textPrimary}`}>
                #{profileData?.id || "-"}
              </span>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all font-semibold text-xs border border-red-500/20 cursor-pointer shrink-0"
          >
            <LogOut size={16} />
            خروج از حساب
          </button>
        </div>
      </LiquidGlass>

      <div className="flex border-b border-slate-200 dark:border-white/10 gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab("info")}
          className={`pb-3 flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === "info"
              ? "border-b-2 border-indigo-500 text-indigo-500"
              : `${textSecondary} hover:text-indigo-500`
          }`}
        >
          <User size={16} />
          مشخصات و اطلاعات فروشگاه
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`pb-3 flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === "security"
              ? "border-b-2 border-indigo-500 text-indigo-500"
              : `${textSecondary} hover:text-indigo-500`
          }`}
        >
          <Shield size={16} />
          مدیریت دستگاه‌های متصل ({activeSessions.length})
        </button>
      </div>

      {activeTab === "info" && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LiquidGlass
              glassStyle={glassStyle}
              className="p-6 space-y-0 bg-[#F7F7F7]! shadow-none!"
            >
              <h3
                className={`text-base font-bold ${textPrimary} flex items-center gap-2`}
              >
                <ShieldCheck size={18} className="text-indigo-500" />
                مشخصات فردی نماینده فروشگاه
              </h3>

              <div
                className={`divide-y ${
                  isLight ? "divide-slate-900/10" : "divide-white/5"
                } text-xs sm:text-sm space-y-3.5`}
              >
                <div className="flex justify-between pt-1">
                  <span className={textSecondary}>نام و نام خانوادگی:</span>
                  <span className={`font-bold ${textPrimary}`}>
                    {profileData?.owner_name || "-"}
                  </span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>
                    شماره تلفن همراه پشتیبان:
                  </span>

                  <span className={`font-semibold ${textPrimary} font-english`}>
                    {profileData?.owner_phone || "-"}
                  </span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>کد ملی نماینده:</span>

                  <span className={`font-semibold ${textPrimary}`}>-</span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>پست الکترونیک نماینده:</span>

                  <span className={`font-semibold ${textPrimary}`}>-</span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>آدرس پرسنلی دفتر:</span>

                  <span className={`font-semibold ${textPrimary} text-xs`}>
                    -
                  </span>
                </div>
              </div>
            </LiquidGlass>

            <LiquidGlass
              glassStyle={glassStyle}
              className="p-6 space-y-0 bg-[#F7F7F7]! shadow-none!"
            >
              <h3
                className={`text-base font-bold ${textPrimary} flex items-center gap-2`}
              >
                <Building size={18} className="text-indigo-500" />
                اطلاعات ثبتی و حقوقی شعبه {profileData?.name || "فروشگاه"}
              </h3>

              <div
                className={`divide-y ${
                  isLight ? "divide-slate-900/10" : "divide-white/5"
                } text-xs sm:text-sm space-y-3.5`}
              >
                <div className="flex justify-between pt-1">
                  <span className={textSecondary}>نام تجاری شعبه:</span>

                  <span className={`font-bold ${textPrimary}`}>
                    {profileData?.name || "-"}
                  </span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>شماره جواز کسب و ثبت:</span>

                  <span className={`font-semibold ${textPrimary} font-english`}>
                    {profileData?.business_license_number || "-"}
                  </span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>نشانی دقیق جغرافیایی:</span>

                  <span className={`font-semibold ${textPrimary} text-xs`}>
                    {profileData?.address || "-"}
                  </span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>تلفن ثابت شعبه:</span>

                  <span className={`font-semibold ${textPrimary} font-english`}>
                    {profileData?.phone || "-"}
                  </span>
                </div>

                <div className="flex justify-between pt-3.5">
                  <span className={textSecondary}>
                    دسته‌بندی صنف و اتحادیه:
                  </span>

                  <span className={`font-semibold ${textPrimary}`}>
                    {profileData?.guild_category || "-"}
                  </span>
                </div>
              </div>
            </LiquidGlass>
          </div>

          <LiquidGlass
            glassStyle={glassStyle}
            className="p-6 bg-[#F7F7F7]! shadow-none!"
          >
            <h3
              className={`text-base font-bold ${textPrimary} flex items-center gap-2 mb-6`}
            >
              <Award size={18} className="text-indigo-500" />
              مدال‌ها و دستاوردهای اعتباری شعبه
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div
                className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex gap-4 items-center`}
              >
                <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500 shrink-0">
                  <Star size={22} className="fill-amber-500/20" />
                </div>

                <div>
                  <h4 className={`text-sm font-bold ${textPrimary}`}>
                    اندازه ۵ ستاره ممتاز
                  </h4>

                  <p className={`text-[11px] ${textTertiary}`}>
                    کسب بالاترین رضایت خریداران اقساطی
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex gap-4 items-center`}
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-500 shrink-0">
                  <CreditCard size={22} />
                </div>

                <div>
                  <h4 className={`text-sm font-bold ${textPrimary}`}>
                    ضمانت‌نامه طلایی اصناف
                  </h4>

                  <p className={`text-[11px] ${textTertiary}`}>
                    دارای رتبه اول خوش‌حسابی بازپرداخت‌ها
                  </p>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex gap-4 items-center`}
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center text-indigo-500 shrink-0">
                  <MapPin size={22} />
                </div>

                <div>
                  <h4 className={`text-sm font-bold ${textPrimary}`}>
                    نماینده برتر پایتخت
                  </h4>

                  <p className={`text-[11px] ${textTertiary}`}>
                    شعبه ممتاز استان تهران در فروش اقساطی
                  </p>
                </div>
              </div>
            </div>
          </LiquidGlass>
        </>
      )}

      {activeTab === "security" && (
        <div className="max-w-3xl mx-auto">
          <LiquidGlass
            glassStyle={glassStyle}
            className="p-6 bg-[#F7F7F7]! shadow-none! space-y-6"
          >
            <div>
              <h3
                className={`text-base font-bold ${textPrimary} flex items-center gap-2 mb-2`}
              >
                <Monitor size={18} className="text-indigo-500" />
                دستگاه‌های متصل به حساب شما
              </h3>

              <p className={`text-xs ${textTertiary}`}>
                در زیر لیست دستگاه‌هایی را مشاهده می‌کنید که در حال حاضر به پنل
                مدیریت فروشگاه دسترسی دارند.
              </p>
            </div>

            <div className="space-y-4">
              {activeSessions.length === 0 ? (
                <div className={`text-center py-8 ${textTertiary} text-xs`}>
                  هیچ سشن فعالی یافت نشد.
                </div>
              ) : (
                activeSessions.map((session) => (
                  <div
                    key={session.id}
                    className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex justify-between items-center`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 shrink-0">
                        <Monitor size={20} />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${textPrimary}`}>
                            {session.device_name}
                          </span>

                          {session.is_current && (
                            <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[9px] px-2 py-0.5 rounded-full font-bold">
                              این دستگاه (فعال)
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 mt-1">
                          <span>آدرس IP: {session.ip_address}</span>

                          <span>آخرین فعالیت: {session.last_activity}</span>
                        </div>
                      </div>
                    </div>

                    {!session.is_current && (
                      <button
                        onClick={() => terminateSession(session.id)}
                        className="p-2 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 rounded-xl transition-all cursor-pointer shrink-0"
                        title="خاتمه دادن به دسترسی"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </LiquidGlass>
        </div>
      )}
    </div>
  );
};

export default ProfileView;
