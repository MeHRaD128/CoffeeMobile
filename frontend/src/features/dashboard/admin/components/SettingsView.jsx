"use client";

import React, { useEffect, useState } from "react";
import {
  Sliders,
  Sun,
  Moon,
  Sparkles,
  Bell,
  ToggleRight,
  Layout,
  ShieldAlert,
  CreditCard,
  Save,
  RefreshCcw,
  Store,
  CheckCircle,
  XCircle,
  Search,
  User,
} from "lucide-react";
import axios from "axios";
import { LiquidGlass } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlass";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const FINANCING_PLANS_URL = `${API_BASE_URL}/central/financing-plans/`;
const SHOPS_URL = `${API_BASE_URL}/central/shops/`;

const getAccessToken = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const token =
    localStorage.getItem("access_token") || localStorage.getItem("accessToken");

  if (!token || token === "undefined" || token === "null") {
    return null;
  }

  return token;
};

const getAuthHeaders = () => {
  const token = getAccessToken();

  return token
    ? {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      }
    : {};
};

const extractList = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

export const SettingsView = ({
  glassStyle,
  setGlassStyle,
  wallpapers,
  activeWallpaper,
  setActiveWallpaper,
}) => {
  const [financingPlans, setFinancingPlans] = useState([]);

  const [plansLoading, setPlansLoading] = useState(false);
  const [plansSaving, setPlansSaving] = useState({});
  const [plansError, setPlansError] = useState("");
  const [plansSuccess, setPlansSuccess] = useState("");

  /*

# Shops

*/

  const [shops, setShops] = useState([]);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [shopsError, setShopsError] = useState("");

  const [selectedShop, setSelectedShop] = useState(null);
  const [shopSearch, setShopSearch] = useState("");

  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [assignmentSaving, setAssignmentSaving] = useState({});
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";

  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";
  const inputBg = isLight ? "bg-slate-950/5" : "bg-white/5";

  /*

# Theme

*/

  const handleThemePreset = (presetType) => {
    if (presetType === "dark") {
      setGlassStyle((prev) => ({
        ...prev,
        theme: "dark",
        blur: 40,
        depth: 35,
        reflectivity: 0.6,
        thickness: 35,
        tint: null,
      }));
    } else if (presetType === "light") {
      setGlassStyle((prev) => ({
        ...prev,
        theme: "light",
        blur: 30,
        depth: 20,
        reflectivity: 0.9,
        thickness: 50,
        tint: null,
      }));
    } else if (presetType === "tinted") {
      setGlassStyle((prev) => ({
        ...prev,
        theme: "tinted",
        blur: 35,
        depth: 45,
        reflectivity: 0.8,
        thickness: 40,
        tint: "rgba(30, 27, 75, 0.45)",
      }));
    } else if (presetType === "white_light") {
      setGlassStyle((prev) => ({
        ...prev,
        theme: "white_light",
        blur: 30,
        depth: 15,
        reflectivity: 0.95,
        thickness: 60,
        tint: "rgba(255, 255, 255, 0.85)",
      }));
    } else if (presetType === "ice") {
      setGlassStyle((prev) => ({
        ...prev,
        theme: "ice",
        blur: 38,
        depth: 28,
        reflectivity: 0.85,
        thickness: 45,
        tint: "rgba(224, 242, 254, 0.25)",
      }));
    } else if (presetType === "dark_glass") {
      setGlassStyle((prev) => ({
        ...prev,
        theme: "dark_glass",
        blur: 45,
        depth: 50,
        reflectivity: 0.7,
        thickness: 30,
        tint: "rgba(15, 23, 42, 0.85)",
      }));
    }
  };

  const handleSliderChange = (key, value) => {
    setGlassStyle((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  /*

# Financing Plans

*/

  const loadFinancingPlans = async () => {
    setPlansLoading(true);
    setPlansError("");

    try {
      const response = await axios.get(FINANCING_PLANS_URL, {
        headers: getAuthHeaders(),
      });

      setFinancingPlans(extractList(response.data));
    } catch (error) {
      console.error(
        "خطا در دریافت طرح‌های تأمین مالی:",
        error.response?.data || error.message
      );

      setPlansError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "دریافت طرح‌های تأمین مالی با خطا مواجه شد."
      );
    } finally {
      setPlansLoading(false);
    }
  };

  useEffect(() => {
    loadFinancingPlans();
  }, []);

  const updateLocalPlan = (planId, key, value) => {
    setFinancingPlans((previousPlans) =>
      previousPlans.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              [key]: value,
            }
          : plan
      )
    );

    setPlansError("");
    setPlansSuccess("");
  };

  const updateFinancingPlan = async (plan) => {
    if (!plan?.id) {
      return;
    }

    const fee = Number(plan.fee_percent);

    if (!Number.isFinite(fee) || fee < 0 || fee > 100) {
      setPlansError("درصد کارمزد باید یک عدد معتبر بین ۰ تا ۱۰۰ باشد.");
      return;
    }

    setPlansSaving((previous) => ({
      ...previous,
      [plan.id]: true,
    }));

    setPlansError("");
    setPlansSuccess("");

    try {
      const response = await axios.patch(
        `${FINANCING_PLANS_URL}${plan.id}/`,
        {
          fee_percent: fee,
          name: plan.name,
          description: plan.description || "",
        },
        {
          headers: getAuthHeaders(),
        }
      );

      const updatedPlan = response.data;

      setFinancingPlans((previousPlans) =>
        previousPlans.map((item) =>
          item.id === plan.id
            ? {
                ...item,
                ...updatedPlan,
              }
            : item
        )
      );

      setPlansSuccess(`کارمزد «${plan.name}» با موفقیت ذخیره شد.`);
    } catch (error) {
      console.error(
        "خطا در بروزرسانی طرح:",
        error.response?.data || error.message
      );

      setPlansError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "ذخیره درصد کارمزد با خطا مواجه شد."
      );
    } finally {
      setPlansSaving((previous) => ({
        ...previous,
        [plan.id]: false,
      }));
    }
  };

  const toggleFinancingPlan = async (plan) => {
    if (!plan?.id) {
      return;
    }

    setPlansSaving((previous) => ({
      ...previous,
      [`toggle-${plan.id}`]: true,
    }));

    setPlansError("");
    setPlansSuccess("");

    try {
      const response = await axios.post(
        `${FINANCING_PLANS_URL}${plan.id}/toggle/`,
        {},
        {
          headers: getAuthHeaders(),
        }
      );

      const updatedPlan = response.data;

      setFinancingPlans((previousPlans) =>
        previousPlans.map((item) =>
          item.id === plan.id
            ? {
                ...item,
                ...updatedPlan,
              }
            : item
        )
      );

      setPlansSuccess(`وضعیت طرح «${plan.name}» تغییر کرد.`);
    } catch (error) {
      console.error(
        "خطا در تغییر وضعیت طرح:",
        error.response?.data || error.message
      );

      setPlansError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "تغییر وضعیت طرح با خطا مواجه شد."
      );
    } finally {
      setPlansSaving((previous) => ({
        ...previous,
        [`toggle-${plan.id}`]: false,
      }));
    }
  };

  /*

# Plan names

*/

  const getPlanName = (plan) => {
    const names = {
      CHECK: "طرح چک",
      GOLD: "طرح طلا",
      SOCIAL_SECURITY: "طرح بازنشستگان تأمین اجتماعی",
      CHECK_TWO_MONTH: "طرح چک دوماهه",
    };

    return names[plan?.code] || plan?.name || "طرح تأمین مالی";
  };

  /*

# Shops

*/

  const loadShops = async () => {
    setShopsLoading(true);
    setShopsError("");

    try {
      const response = await axios.get(SHOPS_URL, {
        headers: getAuthHeaders(),
      });

      setShops(extractList(response.data));
    } catch (error) {
      console.error(
        "خطا در دریافت فروشگاه‌ها:",
        error.response?.data || error.message
      );

      setShopsError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "دریافت لیست فروشگاه‌ها با خطا مواجه شد."
      );
    } finally {
      setShopsLoading(false);
    }
  };

  useEffect(() => {
    loadShops();
  }, []);

  /*

# Select shop

*/

  const selectShop = async (shop) => {
    if (!shop?.id) {
      return;
    }

    setSelectedShop(shop);
    setAssignmentError("");
    setAssignmentSuccess("");
  };

  //   useEffect(() => {
  //   if (!selectedShop) return;

  //   fetchShopFinancingPlans(selectedShop);
  // }, [selectedShop]);

  useEffect(() => {
    if (!selectedShop?.id) return;

    fetchShopFinancingPlans(selectedShop.id);
  }, [selectedShop?.id]);

  /*

# Assign / Remove plan

*/

  const toggleShopPlanAssignment = async (plan) => {
    if (!selectedShop?.id || !plan?.id) {
      return;
    }

    const key = `${selectedShop.id}-${plan.id}`;

    setAssignmentSaving((previous) => ({
      ...previous,
      [key]: true,
    }));

    setAssignmentError("");
    setAssignmentSuccess("");

    const currentlyAssigned = Boolean(plan.assigned_to_selected_shop);

    try {
      if (!currentlyAssigned) {
        await axios.post(
          `${SHOPS_URL}${selectedShop.id}/financing-plans/`,
          {
            plan_id: plan.id,
          },
          {
            headers: getAuthHeaders(),
          }
        );
      } else {
        await axios.post(
          `${SHOPS_URL}${selectedShop.id}/financing-plans/${plan.id}/remove/`,
          {},
          {
            headers: getAuthHeaders(),
          }
        );
      }

      // بسیار مهم:
      // وضعیت واقعی را دوباره از Backend بگیر
      await fetchShopFinancingPlans(selectedShop.id);
    } catch (error) {
      console.error("========== ASSIGNMENT ERROR ==========");
      console.error("STATUS:", error.response?.status);
      console.error("STATUS TEXT:", error.response?.statusText);
      console.error("DATA:", error.response?.data);
      console.error("HEADERS:", error.response?.headers);
      console.error("URL:", error.config?.url);
      console.error("METHOD:", error.config?.method);
      console.error("REQUEST DATA:", error.config?.data);
      console.error("MESSAGE:", error.message);
      console.error("FULL ERROR:", error);
      console.error("======================================");

      const backendError = error.response?.data;

      setAssignmentError(
        backendError?.detail ||
          backendError?.error ||
          backendError?.message ||
          `خطا در درخواست. کد HTTP: ${error.response?.status || "نامشخص"}`
      );
    } finally {
      setAssignmentSaving((previous) => ({
        ...previous,
        [key]: false,
      }));
    }
  };

  const fetchShopFinancingPlans = async (shopId) => {
    if (!shopId) {
      return;
    }

    setAssignmentLoading(true);
    setAssignmentError("");

    try {
      // ==========================================
      // 1. دریافت تمام طرح‌ها
      // ==========================================

      const allPlansResponse = await axios.get(FINANCING_PLANS_URL, {
        headers: getAuthHeaders(),
      });

      // ==========================================
      // 2. دریافت طرح‌های اختصاص‌یافته به فروشگاه
      // ==========================================

      const shopPlansResponse = await axios.get(
        `${SHOPS_URL}${shopId}/financing-plans/`,
        {
          headers: getAuthHeaders(),
        }
      );

      // ==========================================
      // 3. تمام طرح‌ها
      // ==========================================

      const allPlansData = Array.isArray(allPlansResponse.data)
        ? allPlansResponse.data
        : Array.isArray(allPlansResponse.data?.results)
        ? allPlansResponse.data.results
        : Array.isArray(allPlansResponse.data?.data)
        ? allPlansResponse.data.data
        : Array.isArray(allPlansResponse.data?.plans)
        ? allPlansResponse.data.plans
        : [];

      // ==========================================
      // 4. طرح‌های اختصاص‌یافته
      //
      // Backend:
      //
      // {
      //   success: true,
      //   shop_id: 3,
      //   plans: [
      //     {
      //       id: 2,
      //       plan_id: 1,
      //       ...
      //     }
      //   ]
      // }
      // ==========================================

      const shopPlansData = Array.isArray(shopPlansResponse.data)
        ? shopPlansResponse.data
        : Array.isArray(shopPlansResponse.data?.results)
        ? shopPlansResponse.data.results
        : Array.isArray(shopPlansResponse.data?.data)
        ? shopPlansResponse.data.data
        : Array.isArray(shopPlansResponse.data?.plans)
        ? shopPlansResponse.data.plans
        : [];

      console.log("========== SHOP PLAN DEBUG ==========");
      console.log("ALL PLANS:", allPlansData);
      console.log("SHOP PLANS:", shopPlansData);

      // ==========================================
      // 5. ساخت Set از plan_id
      //
      // خیلی مهم:
      //
      // item.id = ID رکورد assignment
      //
      // item.plan_id = ID خود طرح
      //
      // پس باید plan_id را بگیریم.
      // ==========================================

      const assignedPlanIds = new Set(
        shopPlansData
          .filter((item) => item.is_active)
          .map((item) => {
            return Number(item.plan_id ?? item.plan?.id ?? item.plan);
          })
          .filter(Boolean)
      );

      console.log("ASSIGNED PLAN IDS:", Array.from(assignedPlanIds));

      // ==========================================
      // 6. اتصال وضعیت assignment به تمام طرح‌ها
      // ==========================================

      const mergedPlans = allPlansData.map((plan) => ({
        ...plan,
        assigned_to_selected_shop: assignedPlanIds.has(Number(plan.id)),
      }));

      console.log("MERGED PLANS:", mergedPlans);

      setFinancingPlans(mergedPlans);
    } catch (error) {
      console.error("========== SHOP FINANCING PLANS ERROR ==========");

      console.error("STATUS:", error.response?.status);

      console.error("DATA:", error.response?.data);

      console.error("MESSAGE:", error.message);

      setAssignmentError(
        error.response?.data?.detail ||
          error.response?.data?.error ||
          "دریافت طرح‌های فروشگاه با خطا مواجه شد."
      );
    } finally {
      setAssignmentLoading(false);
    }
  };

  const filteredShops = shops.filter((shop) => {
    const search = shopSearch.trim().toLowerCase();

    if (!search) {
      return true;
    }

    return (
      String(shop.name || "")
        .toLowerCase()
        .includes(search) ||
      String(shop.id || "")
        .toLowerCase()
        .includes(search) ||
      String(shop.owner_name || "")
        .toLowerCase()
        .includes(search)
    );
  });

  /*

# Render

*/

  return (
    <div dir="rtl" className="space-y-6">
      <div>
        <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
          تنظیمات محیط فضایی و ظاهری سیستم
        </h2>

        <p className={`text-xs ${textTertiary}`}>
          شخصی‌سازی تصویر پس‌زمینه محیط سه بعدی، میزان شکست نور شیشه و تنظیمات
          پیشخوان
        </p>
      </div>

      {/* ======================================================
      Glass settings
  ====================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <LiquidGlass
          glassStyle={glassStyle}
          className="lg:col-span-8 p-6 space-y-0 bg-[#F7F7F7]! shadow-none!"
        >
          <h3
            className={`text-sm font-bold ${textPrimary} flex items-center gap-2 border-b ${borderClass} pb-3`}
          >
            <Sliders size={16} className="text-indigo-500" />
            تنظیمات پیشرفته انعکاس و شکست نور شیشه (Liquid Glass)
          </h3>

          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  تاری پس‌زمینه شیشه (Backdrop Blur):
                </span>

                <span className="text-indigo-500 font-bold font-english">
                  {glassStyle.blur}px
                </span>
              </div>

              <input
                type="range"
                min="10"
                max="80"
                value={glassStyle.blur}
                onChange={(e) =>
                  handleSliderChange("blur", parseInt(e.target.value))
                }
                className="w-full h-1 bg-indigo-500/15 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  میزان عمق سایه سه بعدی (3D Depth):
                </span>

                <span className="text-indigo-500 font-bold font-english">
                  {glassStyle.depth}px
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="60"
                value={glassStyle.depth}
                onChange={(e) =>
                  handleSliderChange("depth", parseInt(e.target.value))
                }
                className="w-full h-1 bg-indigo-500/15 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  شدت انعکاس نور روی لبه‌ها:
                </span>

                <span className="text-indigo-500 font-bold font-english">
                  {Math.round(glassStyle.reflectivity * 100)}٪
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={glassStyle.reflectivity}
                onChange={(e) =>
                  handleSliderChange("reflectivity", parseFloat(e.target.value))
                }
                className="w-full h-1 bg-indigo-500/15 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>ضخامت فریم دور شیشه:</span>

                <span className="text-indigo-500 font-bold font-english">
                  {glassStyle.thickness}٪
                </span>
              </div>

              <input
                type="range"
                min="10"
                max="100"
                value={glassStyle.thickness}
                onChange={(e) =>
                  handleSliderChange("thickness", parseInt(e.target.value))
                }
                className="w-full h-1 bg-indigo-500/15 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  زبری و بافت دانه‌دانه شیشه:
                </span>

                <span className="text-indigo-500 font-bold font-english">
                  {Math.round(glassStyle.roughness * 100)}٪
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={glassStyle.roughness}
                onChange={(e) =>
                  handleSliderChange("roughness", parseFloat(e.target.value))
                }
                className="w-full h-1 bg-indigo-500/15 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>
        </LiquidGlass>

        <div className="lg:col-span-4 space-y-6">
          <LiquidGlass
            glassStyle={glassStyle}
            className="p-5 space-y-0 bg-[#F7F7F7]! shadow-none!"
          >
            <h3
              className={`text-sm font-bold ${textPrimary} flex items-center gap-2`}
            >
              <Layout size={15} className="text-indigo-500" />
              پوسته‌های آماده شیشه‌ای
            </h3>

            <div className="grid grid-cols-3 gap-3">
              {[
                ["dark", Moon, "تیره فضایی"],
                ["light", Sun, "روشن متالیک"],
                ["tinted", Sparkles, "بنفش فضایی"],
                ["white_light", Sun, "سفید لایت"],
                ["ice", Sparkles, "تم یخی"],
                ["dark_glass", Moon, "تیره شیشه‌ای"],
              ].map(([type, Icon, label]) => (
                <button
                  key={type}
                  onClick={() => handleThemePreset(type)}
                  className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    glassStyle.theme === type
                      ? "bg-[#0D6FFF] text-white border-indigo-500"
                      : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D]"
                  }`}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>
          </LiquidGlass>

          <LiquidGlass
            glassStyle={glassStyle}
            className="p-5 space-y-0 bg-[#F7F7F7]! shadow-none!"
          >
            <h3
              className={`text-sm font-bold ${textPrimary} flex items-center gap-2`}
            >
              <Sparkles size={15} className="text-indigo-500" />
              تغییر تصویر محیط
            </h3>

            <div className="grid grid-cols-2 gap-2.5 max-h-[25vh] overflow-y-auto no-scrollbar">
              {wallpapers.map((wp) => {
                const isActive = activeWallpaper === wp.url;

                return (
                  <div
                    key={wp.id}
                    onClick={() => setActiveWallpaper(wp.url)}
                    className={`relative h-18 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      isActive
                        ? "border-indigo-500 scale-95 shadow-md"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={wp.url}
                      alt={wp.name}
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-black/45 flex items-center justify-center p-1 text-center">
                      <span className="text-[10px] text-white font-semibold">
                        {wp.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </LiquidGlass>
        </div>
      </div>

      {/* ======================================================
      Financing Plans - Central Management
  ====================================================== */}

      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <div>
            <h3
              className={`text-sm font-bold ${textPrimary} flex items-center gap-2`}
            >
              <CreditCard size={16} className="text-indigo-500" />
              مدیریت طرح‌های فروش اقساطی
            </h3>

            <p className={`text-[11px] ${textTertiary} mt-1`}>
              دفتر مرکزی در این بخش می‌تواند طرح‌ها و درصد کارمزد آنها را مدیریت
              کند.
            </p>
          </div>

          <button
            type="button"
            onClick={loadFinancingPlans}
            disabled={plansLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500 text-indigo-500 hover:text-white border border-indigo-500/20 transition-all text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <RefreshCcw
              size={15}
              className={plansLoading ? "animate-spin" : ""}
            />
            بروزرسانی
          </button>
        </div>

        {plansError && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
            {plansError}
          </div>
        )}

        {plansSuccess && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
            <CheckCircle size={15} />
            {plansSuccess}
          </div>
        )}

        {plansLoading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
          </div>
        ) : financingPlans.length === 0 ? (
          <div className={`text-center py-10 ${textTertiary} text-xs`}>
            هیچ طرح تأمین مالی‌ای در سیستم ثبت نشده است.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {financingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`p-5 rounded-2xl ${bgBadge} border ${borderClass} space-y-5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                      <CreditCard size={21} />
                    </div>

                    <div>
                      <h4 className={`text-sm font-bold ${textPrimary}`}>
                        {getPlanName(plan)}
                      </h4>

                      <span
                        className={`text-[10px] ${textTertiary} font-english`}
                      >
                        {plan.code || "-"}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFinancingPlan(plan)}
                    disabled={plansSaving[`toggle-${plan.id}`]}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer disabled:opacity-50 ${
                      plan.is_active
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : "bg-red-500/10 text-red-500 border-red-500/20"
                    }`}
                  >
                    {plan.is_active ? (
                      <>
                        <CheckCircle size={12} />
                        فعال
                      </>
                    ) : (
                      <>
                        <XCircle size={12} />
                        غیرفعال
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-2">
                  <label className={`text-xs font-semibold ${textSecondary}`}>
                    درصد کارمزد
                  </label>

                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={plan.fee_percent ?? 0}
                        onChange={(e) =>
                          updateLocalPlan(
                            plan.id,
                            "fee_percent",
                            e.target.value
                          )
                        }
                        className={`w-full p-3 ${inputBg} border ${borderClass} rounded-xl ${textPrimary} outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm font-english`}
                      />

                      <span
                        className={`absolute left-3 top-1/2 -translate-y-1/2 ${textTertiary} text-xs`}
                      >
                        ٪
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateFinancingPlan(plan)}
                      disabled={plansSaving[plan.id]}
                      className="p-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-all cursor-pointer disabled:opacity-50"
                    >
                      {plansSaving[plan.id] ? (
                        <RefreshCcw size={17} className="animate-spin" />
                      ) : (
                        <Save size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {plan.description && (
                  <p className={`text-[11px] ${textTertiary} leading-relaxed`}>
                    {plan.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </LiquidGlass>

      {/* ======================================================
      Assign Financing Plans To Shops
      ====================================================== */}

      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        <div className="mb-6">
          <h3
            className={`text-sm font-bold ${textPrimary} flex items-center gap-2`}
          >
            <Store size={17} className="text-indigo-500" />
            اختصاص طرح تأمین مالی به فروشگاه‌ها
          </h3>

          <p className={`text-[11px] ${textTertiary} mt-1`}>
            در این بخش دفتر مرکزی تعیین می‌کند هر فروشگاه به کدام طرح‌های تأمین
            مالی دسترسی داشته باشد.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Shops */}

          <div className="lg:col-span-5">
            <div className={`p-4 rounded-2xl ${bgBadge} border ${borderClass}`}>
              <div className="relative mb-4">
                <Search
                  size={16}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${textTertiary}`}
                />

                <input
                  type="text"
                  value={shopSearch}
                  onChange={(e) => setShopSearch(e.target.value)}
                  placeholder="جستجوی فروشگاه..."
                  className={`w-full pr-10 pl-3 py-3 ${inputBg} border ${borderClass} rounded-xl ${textPrimary} outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs`}
                />
              </div>

              {shopsLoading ? (
                <div className="flex justify-center py-10">
                  <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-indigo-500" />
                </div>
              ) : shopsError ? (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
                  {shopsError}
                </div>
              ) : filteredShops.length === 0 ? (
                <div className={`text-center py-10 ${textTertiary} text-xs`}>
                  فروشگاه تأییدشده‌ای پیدا نشد.
                </div>
              ) : (
                <div className="space-y-2 max-h-105 overflow-y-auto no-scrollbar">
                  {filteredShops.map((shop) => {
                    const selected = selectedShop?.id === shop.id;

                    return (
                      <button
                        type="button"
                        key={shop.id}
                        onClick={() => selectShop(shop)}
                        className={`w-full text-right p-3.5 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? "bg-indigo-500/10 border-indigo-500/40"
                            : `${bgBadge} ${borderClass} hover:border-indigo-500/30`
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              selected
                                ? "bg-indigo-500 text-white"
                                : "bg-indigo-500/10 text-indigo-500"
                            }`}
                          >
                            <Store size={18} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-xs font-bold ${textPrimary} truncate`}
                            >
                              {shop.name || "فروشگاه بدون نام"}
                            </div>

                            <div
                              className={`text-[10px] ${textTertiary} mt-1 flex items-center gap-2`}
                            >
                              <span>شناسه #{shop.id}</span>

                              {shop.owner_name && (
                                <>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <User size={10} />
                                    {shop.owner_name}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {selected && (
                            <CheckCircle
                              size={18}
                              className="text-indigo-500 shrink-0"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Plans */}

          <div className="lg:col-span-7">
            {!selectedShop ? (
              <div
                className={`h-full min-h-75 rounded-2xl ${bgBadge} border ${borderClass} flex flex-col items-center justify-center text-center p-8`}
              >
                <Store size={40} className={`${textTertiary} mb-4`} />

                <h4 className={`text-sm font-bold ${textPrimary}`}>
                  یک فروشگاه انتخاب کنید
                </h4>

                <p className={`text-[11px] ${textTertiary} mt-2 max-w-sm`}>
                  ابتدا فروشگاه موردنظر را از لیست انتخاب کنید تا طرح‌های تأمین
                  مالی قابل اختصاص به آن نمایش داده شوند.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-2xl ${bgBadge} border ${borderClass}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-500 text-white flex items-center justify-center">
                      <Store size={20} />
                    </div>

                    <div>
                      <h4 className={`text-sm font-bold ${textPrimary}`}>
                        {selectedShop.name}
                      </h4>

                      <p className={`text-[10px] ${textTertiary}`}>
                        مدیریت طرح‌های اختصاص‌یافته به این فروشگاه
                      </p>
                    </div>
                  </div>
                </div>

                {assignmentError && (
                  <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs">
                    {assignmentError}
                  </div>
                )}

                {assignmentSuccess && (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-xs flex items-center gap-2">
                    <CheckCircle size={15} />
                    {assignmentSuccess}
                  </div>
                )}

                {assignmentLoading ? (
                  <div className="flex justify-center py-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {financingPlans
                      .filter((plan) => plan.is_active)
                      .map((plan) => {
                        const savingKey = `${selectedShop.id}-${plan.id}`;

                        const assigned = Boolean(
                          plan.assigned_to_selected_shop
                        );

                        const isSaving = Boolean(assignmentSaving[savingKey]);

                        return (
                          <div
                            key={plan.id}
                            className={`
            group
            p-4
            rounded-2xl
            ${bgBadge}
            border
            ${borderClass}
            flex
            items-center
            justify-between
            gap-4
            transition-all
            duration-200
            ${
              assigned
                ? "hover:border-emerald-500/30"
                : "hover:border-indigo-500/30"
            }
          `}
                          >
                            {/* ======================================================
              Plan Information
          ====================================================== */}

                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`
                w-10
                h-10
                rounded-xl
                flex
                items-center
                justify-center
                shrink-0
                transition-all
                ${
                  assigned
                    ? "bg-emerald-500/10 text-emerald-500"
                    : "bg-indigo-500/10 text-indigo-500"
                }
              `}
                              >
                                {assigned ? (
                                  <CheckCircle size={18} />
                                ) : (
                                  <CreditCard size={18} />
                                )}
                              </div>

                              <div className="min-w-0">
                                <h5
                                  className={`
                  text-xs
                  font-bold
                  ${textPrimary}
                  truncate
                `}
                                >
                                  {getPlanName(plan)}
                                </h5>

                                <div
                                  className={`
                  flex
                  items-center
                  gap-2
                  mt-1
                  text-[10px]
                  ${textTertiary}
                `}
                                >
                                  <span>کارمزد: {plan.fee_percent ?? 0}٪</span>

                                  <span>•</span>

                                  <span>شناسه طرح #{plan.id}</span>
                                </div>

                                {/* وضعیت اختصاص */}
                                <div className="mt-1.5">
                                  {assigned ? (
                                    <span className="inline-flex items-center gap-1 text-[9px] font-medium text-emerald-600">
                                      <CheckCircle size={10} />
                                      این طرح برای فروشگاه فعال است
                                    </span>
                                  ) : (
                                    <span
                                      className={`text-[9px] ${textTertiary}`}
                                    >
                                      این طرح برای فروشگاه فعال نیست
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* ======================================================
              Assign / Remove Button
          ====================================================== */}

                            <button
                              type="button"
                              onClick={() => toggleShopPlanAssignment(plan)}
                              disabled={isSaving}
                              title={
                                assigned
                                  ? "حذف اختصاص طرح از این فروشگاه"
                                  : "اختصاص طرح به این فروشگاه"
                              }
                              className={`
              relative
              shrink-0
              min-w-32
              flex
              items-center
              justify-center
              gap-2
              px-4
              py-2.5
              rounded-xl
              text-[10px]
              font-bold
              border
              transition-all
              duration-200
              cursor-pointer
              disabled:opacity-50
              disabled:cursor-not-allowed

              ${
                assigned
                  ? `
                    bg-emerald-500/10
                    text-emerald-600
                    border-emerald-500/20

                    hover:bg-red-500/10
                    hover:text-red-500
                    hover:border-red-500/20
                  `
                  : `
                    bg-indigo-500
                    text-white
                    border-indigo-500

                    hover:bg-indigo-600
                    hover:border-indigo-600
                  `
              }
            `}
                            >
                              {isSaving ? (
                                <>
                                  <RefreshCcw
                                    size={14}
                                    className="animate-spin"
                                  />

                                  <span>در حال پردازش...</span>
                                </>
                              ) : assigned ? (
                                <>
                                  {/* حالت عادی */}
                                  <span className="flex items-center gap-2 group-hover:hidden">
                                    <CheckCircle size={14} />
                                    اختصاص داده شده
                                  </span>

                                  {/* حالت Hover */}
                                  <span className="hidden items-center gap-2 group-hover:flex">
                                    <XCircle size={14} />
                                    حذف اختصاص
                                  </span>
                                </>
                              ) : (
                                <>
                                  <CreditCard size={14} />
                                  اختصاص طرح
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </LiquidGlass>

      {/* ======================================================
      Notifications
  ====================================================== */}

      <LiquidGlass
        glassStyle={glassStyle}
        className="p-6 bg-[#F7F7F7]! shadow-none!"
      >
        <h3
          className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-4`}
        >
          <Bell size={16} className="text-indigo-500" />
          تنظیمات اعلانات و فرآیند سامانه کافه قسطی
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`flex items-center justify-between p-3.5 rounded-2xl ${bgBadge} border ${borderClass}`}
          >
            <div>
              <h4 className={`text-xs sm:text-sm font-bold ${textPrimary}`}>
                ارسال خودکار پیامک سررسید اقساط
              </h4>

              <p className={`text-[11px] ${textTertiary}`}>
                ارسال پیامک یادآوری قسط ۳ روز قبل از تاریخ سررسید به مشتری
              </p>
            </div>

            <button className="text-indigo-500 cursor-pointer">
              <ToggleRight size={36} />
            </button>
          </div>

          <div
            className={`flex items-center justify-between p-3.5 rounded-2xl ${bgBadge} border ${borderClass}`}
          >
            <div>
              <h4 className={`text-xs sm:text-sm font-bold ${textPrimary}`}>
                استعلام هوشمند یکپارچه در گام دوم
              </h4>

              <p className={`text-[11px] ${textTertiary}`}>
                انجام استعلام خودکار با ثبت ملی و تلفن همراه در فرآیند ERP
              </p>
            </div>

            <button className="text-indigo-500 cursor-pointer">
              <ToggleRight size={36} />
            </button>
          </div>
        </div>
      </LiquidGlass>

      <div className="p-4 rounded-2xl flex items-start gap-3 text-xs text-[#FF060B] font-semibold shrink-0">
        <ShieldAlert size={16} className="shrink-0 mt-0.5" />

        <span>
          تغییرات ظاهری شبیه‌سازی شده روی حافظه موقت مرورگر شما ذخیره شده و با
          هر بازدید بلافاصله اعمال خواهند شد.
        </span>
      </div>
    </div>
  );
};

export default SettingsView;
