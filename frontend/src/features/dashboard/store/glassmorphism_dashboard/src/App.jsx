"use client";
import React, { useState, useMemo, useEffect } from "react";
import {
  Home,
  User,
  Layers3,
  ShoppingBag,
  MessageSquare,
  Settings,
  Bell,
  Search,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Import custom visionOS components
import { LiquidGlassDock } from "./components/LiquidGlassDock";
import { LiquidGlassDockBottom } from "./components/LiquidGlassDockBottom";
import { DashboardView } from "./components/DashboardView";
import { CRMView } from "./components/CRMView";
import { ERPView } from "./components/ERPView";
import { CommerceView } from "./components/CommerceView";
import { TicketingView } from "./components/TicketingView";
import { ProfileView } from "./components/ProfileView";
import { SettingsView } from "./components/SettingsView";

export default function App() {
  const USERNAME = "مهراد";

  // 1. Curated Environmental Wallpapers
  const wallpapers = useMemo(
    () => [
      {
        id: "sequoia",
        name: "غروب سکویا (سیستم‌عامل اپل)",
        url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2560&auto=format&fit=crop",
      },
      {
        id: "nebula",
        name: "سحابی تاریک کیهانی",
        url: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?q=80&w=2560&auto=format&fit=crop",
      },
      {
        id: "aurora",
        name: "شفق قطبی سبز و صورتی",
        url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=2560&auto=format&fit=crop",
      },
      {
        id: "abstract",
        name: "امواج شیشه‌ای انتزاعی سه بعدی",
        url: "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=2560&auto=format&fit=crop",
      },
      {
        id: "fuji",
        name: "غروب آفتاب کوه فوجی ژاپن",
        url: "https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=2560&auto=format&fit=crop",
      },
    ],
    []
  );

  const [activeWallpaper, setActiveWallpaper] = useState(wallpapers[0].url);

  // 2. Global Glassmorphic Parameters
  const [glassStyle, setGlassStyle] = useState({
    depth: 35,
    blur: 35,
    tint: null,
    reflectivity: 0.75,
    thickness: 35,
    roughness: 0.15,
    theme: "dark",
  });

  // 3. Navigation Views Setup
  const [activeView, setActiveView] = useState("dashboard");
  const [mounted, setMounted] = useState(false);

  const sidebarItems = useMemo(
    () => [
      { id: "dashboard", title: "پیشخوان اصلی", icon: Home },
      { id: "crm", title: "مشتریان و اقساط", icon: User },
      { id: "erp", title: "ثبت قسط و فاکتور", icon: Layers3 },
      { id: "commerce", title: "فروشگاه کالا", icon: ShoppingBag },
      { id: "ticketing", title: "پشتیبانی تیکت", icon: MessageSquare },
      { id: "settings", title: "تنظیمات فضایی", icon: Settings },
    ],
    []
  );

  // 4. Prefilled Master Customers State for CRM/ERP interaction
  const [customers, setCustomers] = useState([
    {
      id: 1,
      name: "علی بهرامی",
      nationalId: "۰۰۱۲۳۴۵۶۷۸",
      fatherName: "حسین",
      phone: "۰۹۱۲۳۴۵۶۷۸۹",
      address: "تهران، خیابان ولیعصر، نرسیده به میدان ونک، کوچه شروان، پلاک ۴",
      postalCode: "۱۴۳۵۶۷۸۹۰۱",
      occupation: "برنامه‌نویس ارشد",
      workAddress: "تهران، پارک فناوری پردیس، شرکت دانش‌بنیان فناوران",
      productName: "iPhone 15 Pro 256GB",
      planType: "طرح طلایی کافه قسطی",
      totalAmount: 65000000,
      downPayment: 15000000,
      months: 12,
      monthlyPayment: 4850000,
      interestRate: 2.5,
      paidInstallments: 4,
      status: "active",
      documents: {
        nationalIdFront:
          "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?q=80&w=600&auto=format&fit=crop",
        nationalIdBack:
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop",
        payStub:
          "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?q=80&w=600&auto=format&fit=crop",
      },
      installments: [
        {
          monthNumber: 1,
          dueDate: "1404/11/05",
          amount: 4850000,
          isPaid: true,
          paidDate: "1404/11/04",
        },
        {
          monthNumber: 2,
          dueDate: "1404/12/05",
          amount: 4850000,
          isPaid: true,
          paidDate: "1404/12/05",
        },
        {
          monthNumber: 3,
          dueDate: "1405/01/05",
          amount: 4850000,
          isPaid: true,
          paidDate: "1405/01/05",
        },
        {
          monthNumber: 4,
          dueDate: "1405/02/05",
          amount: 4850000,
          isPaid: true,
          paidDate: "1405/02/03",
        },
        {
          monthNumber: 5,
          dueDate: "1405/03/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 6,
          dueDate: "1405/04/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 7,
          dueDate: "1405/05/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 8,
          dueDate: "1405/06/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 9,
          dueDate: "1405/07/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 10,
          dueDate: "1405/08/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 11,
          dueDate: "1405/09/05",
          amount: 4850000,
          isPaid: false,
        },
        {
          monthNumber: 12,
          dueDate: "1405/10/05",
          amount: 4850000,
          isPaid: false,
        },
      ],
    },
    {
      id: 2,
      name: "زهرا سعیدی",
      nationalId: "۱۲۹۸۷۶۵۴۳۲",
      fatherName: "رضا",
      phone: "۰۹۱۹۸۷۶۵۴۳۲",
      address: "شیراز، بلوار ارم، کوچه ۱۲، پلاک ۱۵",
      postalCode: "۷۱۴۵۶۷۸۹۱۲",
      occupation: "پزشک عمومی",
      workAddress: "شیراز، بیمارستان نمازی، بخش اورژانس",
      productName: "Samsung Galaxy S24 Ultra",
      planType: "طرح بدون بهره کادر درمان",
      totalAmount: 72000000,
      downPayment: 22000000,
      months: 6,
      monthlyPayment: 8333000,
      interestRate: 0,
      paidInstallments: 5,
      status: "active",
      documents: {
        nationalIdFront:
          "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?q=80&w=600&auto=format&fit=crop",
        nationalIdBack:
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop",
        payStub:
          "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?q=80&w=600&auto=format&fit=crop",
      },
      installments: [
        {
          monthNumber: 1,
          dueDate: "1404/09/15",
          amount: 8333000,
          isPaid: true,
          paidDate: "1404/09/14",
        },
        {
          monthNumber: 2,
          dueDate: "1404/10/15",
          amount: 8333000,
          isPaid: true,
          paidDate: "1404/10/15",
        },
        {
          monthNumber: 3,
          dueDate: "1404/11/15",
          amount: 8333000,
          isPaid: true,
          paidDate: "1404/11/15",
        },
        {
          monthNumber: 4,
          dueDate: "1404/12/15",
          amount: 8333000,
          isPaid: true,
          paidDate: "1404/12/12",
        },
        {
          monthNumber: 5,
          dueDate: "1405/01/15",
          amount: 8333000,
          isPaid: true,
          paidDate: "1405/01/15",
        },
        {
          monthNumber: 6,
          dueDate: "1405/02/15",
          amount: 8333000,
          isPaid: false,
        },
      ],
    },
    {
      id: 3,
      name: "مهران کریمی",
      nationalId: "۰۴۴۱۲۳۹۸۷۶",
      fatherName: "احمد",
      phone: "۰۹۳۵۱۲۳۴۵۶۷",
      address: "اصفهان، خیابان خاقانی، مجتمع پارس، واحد ۳",
      postalCode: "۸۱۳۴۵۶۷۸۹۰",
      occupation: "صاحب مغازه پوشاک",
      workAddress: "اصفهان، مجتمع تجاری سیتی سنتر، طبقه همکف، بوتیک شیک",
      productName: "iPhone 13 128GB",
      planType: "طرح نقره‌ای بلندمدت",
      totalAmount: 38000000,
      downPayment: 8000000,
      months: 18,
      monthlyPayment: 2150000,
      interestRate: 3,
      paidInstallments: 10,
      status: "overdue",
      documents: {
        nationalIdFront:
          "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?q=80&w=600&auto=format&fit=crop",
        nationalIdBack:
          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop",
        payStub:
          "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?q=80&w=600&auto=format&fit=crop",
      },
      installments: [
        {
          monthNumber: 1,
          dueDate: "1404/03/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/03/10",
        },
        {
          monthNumber: 2,
          dueDate: "1404/04/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/04/08",
        },
        {
          monthNumber: 3,
          dueDate: "1404/05/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/05/10",
        },
        {
          monthNumber: 4,
          dueDate: "1404/06/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/06/09",
        },
        {
          monthNumber: 5,
          dueDate: "1404/07/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/07/10",
        },
        {
          monthNumber: 6,
          dueDate: "1404/08/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/08/09",
        },
        {
          monthNumber: 7,
          dueDate: "1404/09/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/09/10",
        },
        {
          monthNumber: 8,
          dueDate: "1404/10/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/10/10",
        },
        {
          monthNumber: 9,
          dueDate: "1404/11/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/11/10",
        },
        {
          monthNumber: 10,
          dueDate: "1404/12/10",
          amount: 2150000,
          isPaid: true,
          paidDate: "1404/12/09",
        },
        {
          monthNumber: 11,
          dueDate: "1405/01/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 12,
          dueDate: "1405/02/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 13,
          dueDate: "1405/03/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 14,
          dueDate: "1405/04/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 15,
          dueDate: "1405/05/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 16,
          dueDate: "1405/06/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 17,
          dueDate: "1405/07/10",
          amount: 2150000,
          isPaid: false,
        },
        {
          monthNumber: 18,
          dueDate: "1405/08/10",
          amount: 2150000,
          isPaid: false,
        },
      ],
    },
  ]);

  // 5. Product selected in Commerce catalog to pre-fill in ERP
  const [selectedProductForInstallment, setSelectedProductForInstallment] =
    useState(null);

  // Appends a new customer to the global state
  const handleAddCustomer = (newCustomer) => {
    setCustomers((prev) => [newCustomer, ...prev]);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center bg-black p-4 font-semibold text-white min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-t-indigo-400 border-white/10 animate-spin" />
          <p className="text-sm font-medium tracking-wide">
            در حال بارگذاری میزکار فضایی کافه قسطی...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black font-sans select-none">
      {/* Immersive Environment Background Image */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center transition-all duration-1000 ease-in-out filter brightness-[0.8]"
        style={{ backgroundImage: `url(${activeWallpaper})` }}
      />

      {/* Spatial Ambient Blur Blobs */}
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />
      <div className="absolute -left-48 -top-48 h-125 w-125 rounded-full bg-indigo-500/15 blur-[120px] animate-spatial-pulse pointer-events-none" />
      <div
        className="absolute -right-48 -bottom-48 h-150 w-150 rounded-full bg-purple-500/15 blur-[140px] animate-spatial-pulse pointer-events-none"
        style={{ animationDelay: "3s" }}
      />

      {/* Main Workspace Frame */}
      <div className="relative z-20 flex h-screen items-center justify-center overflow-hidden px-2 sm:px-4 lg:px-6 py-2 sm:py-4">
        <div className="flex w-full max-w-7xl h-full items-center justify-center gap-6 lg:gap-8">
          {/* LEFT SIDE: Vertical Dock */}
          <div className="hidden lg:flex h-[90vh] shrink-0">
            <LiquidGlassDock
              items={sidebarItems}
              activeView={activeView}
              setActiveView={setActiveView}
              glassStyle={glassStyle}
            />
          </div>

          {/* CENTER PANEL: Translucent visionOS Window */}
          <motion.div
            layout
            className="relative flex h-full max-h-[96vh] w-full flex-col overflow-hidden rounded-[36px] border border-white/15 bg-black/25 shadow-[0_25px_80px_rgba(0,0,0,0.50)] backdrop-blur-3xl"
          >
            {/* Specular Inner Glare Overlay */}
            <div className="absolute inset-0 bg-linear-to-tr from-white/0 via-white/2 to-white/8 pointer-events-none rounded-[36px]" />

            <div className="relative z-10 flex w-full h-full flex-col overflow-hidden">
              {/* Apple macOS/visionOS Window Traffic Light Controls */}
              <div className="absolute top-4.5 right-6 z-50 flex items-center gap-1.5 pointer-events-none">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-600/30 shadow-sm shadow-rose-500/20" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-600/30 shadow-sm shadow-amber-500/20" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-600/30 shadow-sm shadow-emerald-500/20" />
              </div>

              {/* Top Spatial Window Bar */}
              <TopBar USERNAME={USERNAME} setActiveView={setActiveView} />

              {/* Scrollable View Canvas */}
              <div
                className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-24 pt-4 sm:px-6 lg:px-8 no-scrollbar"
                style={{ scrollbarWidth: "none" }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeView}
                    initial={{ opacity: 0, scale: 0.97, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: -15 }}
                    transition={{ type: "spring", stiffness: 200, damping: 22 }}
                    className="pb-8"
                  >
                    {activeView === "dashboard" && (
                      <DashboardView
                        glassStyle={glassStyle}
                        USERNAME={USERNAME}
                        setActiveView={setActiveView}
                      />
                    )}

                    {activeView === "crm" && (
                      <CRMView
                        glassStyle={glassStyle}
                        customers={customers}
                        setCustomers={setCustomers}
                      />
                    )}

                    {activeView === "erp" && (
                      <ERPView
                        glassStyle={glassStyle}
                        onAddCustomer={handleAddCustomer}
                        setActiveView={setActiveView}
                        selectedProduct={selectedProductForInstallment}
                        clearSelectedProduct={() =>
                          setSelectedProductForInstallment(null)
                        }
                      />
                    )}

                    {activeView === "commerce" && (
                      <CommerceView
                        glassStyle={glassStyle}
                        onSelectProductForInstallment={
                          setSelectedProductForInstallment
                        }
                        setActiveView={setActiveView}
                      />
                    )}

                    {activeView === "ticketing" && (
                      <TicketingView
                        glassStyle={glassStyle}
                        USERNAME={USERNAME}
                      />
                    )}

                    {activeView === "profile" && (
                      <ProfileView
                        glassStyle={glassStyle}
                        USERNAME={USERNAME}
                      />
                    )}

                    {activeView === "settings" && (
                      <SettingsView
                        glassStyle={glassStyle}
                        setGlassStyle={setGlassStyle}
                        wallpapers={wallpapers}
                        activeWallpaper={activeWallpaper}
                        setActiveWallpaper={setActiveWallpaper}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Spatial Footer branding */}
                <div className="mt-8 border-t border-white/5 pt-6 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/30">
                  <span>
                    ۱۴۰۵ © طراحی هوشمند با الهام از اصول زبان طراحی اپل
                    کوپرتینو.
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles size={12} className="text-indigo-400" />
                    کافه قسطی شعبه شریعتی (محیط آزمایشی)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* MOBILE BOTTOM DOCK */}
      <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 lg:hidden">
        <LiquidGlassDockBottom
          items={sidebarItems}
          activeView={activeView}
          setActiveView={setActiveView}
          glassStyle={glassStyle}
        />
      </div>
    </div>
  );
}

const TopBar = ({ USERNAME, setActiveView }) => {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 px-4 py-4 md:flex-row md:items-center md:justify-between sm:px-6 lg:px-8 bg-black/10 backdrop-blur-md">
      {/* Branding */}
      <div className="flex items-center gap-3 pl-16">
        {" "}
        {/* Pushed left to make room for traffic lights on the right */}
        <div
          onClick={() => setActiveView("profile")}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-indigo-300 shadow-inner cursor-pointer hover:bg-white/10 transition-colors animate-spatial-pulse"
        >
          <Sparkles size={20} className="animate-pulse" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-1">
            <span>👋 سلام، {USERNAME} عزیز</span>
          </h2>
          <p className="text-[10px] sm:text-xs text-white/50 font-medium">
            میزکار اختصاصی ثبت فاکتور و مدیریت اقساط کافه قسطی
          </p>
        </div>
      </div>

      {/* Search Bar & Actions */}
      <div className="flex items-center gap-2.5">
        {/* Global Search */}
        <div className="flex h-11 flex-1 min-w-45 sm:min-w-65 items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 backdrop-blur-md focus-within:border-indigo-400 transition-colors">
          <Search size={16} className="text-white/40" />
          <input
            placeholder="جستجوی سریع پرونده‌ها یا کالاها..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-white/30 text-right"
          />
        </div>

        {/* Notifications */}
        <button
          onClick={() => setActiveView("ticketing")}
          className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
        >
          <Bell size={18} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-black" />
        </button>

        {/* Mini avatar */}
        <button
          onClick={() => setActiveView("profile")}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 overflow-hidden active:scale-95 transition-all cursor-pointer"
        >
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop"
            alt="Profile Avatar"
            className="w-full h-full object-cover"
          />
        </button>
      </div>
    </div>
  );
};
