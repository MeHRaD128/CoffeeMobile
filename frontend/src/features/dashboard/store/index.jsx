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
// import { LiquidGlass } from "@specy/liquid-glass-react";
import { LiquidGlass } from "@/lib/LiquidGlass";
import { LiquidGlassDock } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlassDock";
import { LiquidGlassDockBottom } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/LiquidGlassDockBottom";
import { DashboardView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/DashboardView";
import { CRMView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/CRMView";
import { ERPView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/ERPView";
import { CommerceView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/CommerceView";
import { TicketingView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/TicketingView";
import { ProfileView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/ProfileView";
import { SettingsView } from "@/features/dashboard/store/glassmorphism_dashboard/src/components/SettingsView";
import FinancialCenterView from "./glassmorphism_dashboard/src/components/FinancialCenterView";

export default function StoreDashboard() {
  const USERNAME = "مهراد";
  const wallpapers = useMemo(
    () => [
      {
        id: "ipad_light",
        name: "سیستم عامل آیپد",
        url: "/images/Wallpaper.jpg",
      },
      {
        id: "ipad_dark",
        name: "سیستم عامل آیپد تم دارک",
        url: "/images/dark-wallpaper.jpg",
      },
      {
        id: "mac_light",
        name: "سیستم عامل مک",
        url: "/images/mac_wallpaper.jpg",
      },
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
  const [activeWallpaper, setActiveWallpaper] = useState(wallpapers[2].url);
  const [glassStyle, setGlassStyle] = useState({
    depth: 35,
    blur: 35,
    tint: null,
    reflectivity: 0.75,
    thickness: 35,
    roughness: 0.15,
    theme: "white_light",
  });
  const [activeView, setActiveView] = useState("dashboard");
  const [mounted, setMounted] = useState(false);
  const sidebarItems = useMemo(
    () => [
      { id: "dashboard", title: "پیشخوان اصلی", icon: Home },
      { id: "crm", title: "مشتریان و اقساط", icon: User },
      { id: "erp", title: "ثبت قسط و فاکتور", icon: Layers3 },
      { id: "financial", title: "بخش مالی", icon: Layers3 },
      { id: "commerce", title: "فروشگاه کالا", icon: ShoppingBag },
      { id: "ticketing", title: "پشتیبانی تیکت", icon: MessageSquare },
      { id: "settings", title: "تنظیمات فضایی", icon: Settings },
    ],
    []
  );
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
  const [selectedProductForInstallment, setSelectedProductForInstallment] =
    useState(null);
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
            Loading dashboard, please wait...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black select-none">
      <div
        className="fixed inset-0 scale-105 bg-cover bg-center transition-all duration-1000 ease-in-out filter brightness-[0.]"
        style={{ backgroundImage: `url(${activeWallpaper})` }}
      />

      <div className="absolute inset-0 bg-black/ pointer-events-none" />
      <div className="absolute -left-48 -top-48 h-125 w-125 rounded-full bg-indigo-500/15 blur-[120px] animate-spatial-pulse pointer-events-none" />
      <div
        className="absolute -right-48 -bottom-48 h-150 w-150 rounded-full bg-purple-500/15 blur-[140px] animate-spatial-pulse pointer-events-none"
        style={{ animationDelay: "3s" }}
      />

      <div className="relative z-20 flex h-screen items-center justify-center px-2 sm:px-4 lg:px-6 py-2 sm:py-4">
        <div className="flex w-full max-w-9xl h-full items-center justify-center gap-6 lg:gap-8">
          <div className="hidden lg:flex h-[] shrink-0">
            <LiquidGlassDock
              items={sidebarItems}
              activeView={activeView}
              setActiveView={setActiveView}
              glassStyle={glassStyle}
            />
          </div>

          <motion.div
            layout
            className="relative flex h-[96vh] max-h-290 w-full max-w-400 flex-col overflow-hidden p-1 rounded-[50px] ring ring-gray/20 bg-white shadow-[0_20px_110px_rgba(0,0,0,0.250)] backdrop-blur-3xl"
          >
            <div className="absolute inset-0 bg-linear-to-tr from-white/0 via-white/2 to-white/8 pointer-events-none rounded-[36px]" />

            <div className="relative z-10 flex w-full h-full flex-col overflow-hidden">
              <div className="absolute top-4.5 right-6 z-50 flex items-center gap-1.5 pointer-events-none">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-600/30 shadow-sm shadow-rose-500/20" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-600/30 shadow-sm shadow-amber-500/20" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-600/30 shadow-sm shadow-emerald-500/20" />
              </div>

              <TopBar
                USERNAME={USERNAME}
                setActiveView={setActiveView}
                glassStyle={glassStyle}
              />

              <div
                className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-5 pt-4 sm:px-4 lg:px-4 no-scrollbar"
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

                    {activeView === "financial" && (
                      <FinancialCenterView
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

                <div className="mt-8 border-t border-white/5 pt-6 pb-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-slate-600">
                  <span>
                    ۱۴۰۵ © طراحی هوشمند با الهام از اصول زبان طراحی اپل
                    کوپرتینو.
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles size={12} className="text-blue-600" />
                    کافه قسطی شعبه شریعتی (محیط آزمایشی)
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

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

const TopBar = ({ USERNAME, setActiveView, glassStyle }) => {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 px-4 py-4 md:flex-row md:items-center md:justify-between sm:px-6 lg:px-8 bg-black/ backdrop-blur-md">
      <div className="flex items-center gap-2.5 order-2 md:order-1 lg:order-1">
        <LiquidGlass glassStyle={glassStyle} className="">
          <button
            onClick={() => setActiveView("profile")}
            className="flex h-11 w-11 items-center justify-center rounded-2xl scale-95 border overflow-hidden active:scale-85 shadow-[0_10px_30px_rgba(0,0,0,0.100)] transition-all cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop"
              alt="Profile Avatar"
              className="w-full h-full object-cover"
            />
          </button>
        </LiquidGlass>

        <LiquidGlass glassStyle={glassStyle} className="z-10">
          <button
            onClick={() => setActiveView("ticketing")}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#262626] hover:text-[#A4A4A4] hover:bg-white/10 active:scale-95 shadow-[0_10px_30px_rgba(0,0,0,0.100)] transition-all cursor-pointer"
          >
            <Bell size={18} />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#2962D9] rounded-full ring- ring-" />
          </button>
        </LiquidGlass>

        <LiquidGlass glassStyle={glassStyle} className="flex w-45 rounded-full">
          <div className="flex h-10 flex-1 min-w-45 sm:min-w-45 items-center gap-2.5 rounded-full text-[#262626] border border-white/10 bg-white/5 px-3 backdrop-blur- focus-within:border[#2962D9] shadow-[0_10px_30px_rgba(0,0,0,0.100)] transition-colors">
            <Search size={16} className="text-[#262626]" />
            <input
              placeholder="Search"
              className="w-full bg-transparent text-md text-[#262626] outline-none placeholder:text-[#262626]"
            />
          </div>
        </LiquidGlass>
      </div>

      <div className="flex items-center gap-3 pl-0 order-1 md:order-1 justify-end">
        <div>
          <h2 className="text-base justify-end sm:text-lg font-bold tracking-tight text-[#262626] flex items-center gap-1">
            <span>👋 سلام، {USERNAME} عزیز</span>
          </h2>
          <p className="text-[10px] sm:text-xs text-[#262626] font-medium">
            میزکار اختصاصی ثبت فاکتور و مدیریت اقساط کافه قسطی
          </p>
        </div>
        <LiquidGlass glassStyle={glassStyle}>
          <div
            onClick={() => setActiveView("profile")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-indigo-300 shadow-[0_10px_30px_rgba(0,0,0,0.100)] cursor-pointer transition-colors animate-spatial-pulse"
          >
            <Sparkles size={20} className="animate-pulse" />
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
};
