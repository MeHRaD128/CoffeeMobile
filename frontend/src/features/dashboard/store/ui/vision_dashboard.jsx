"use client";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  User,
  Layers3,
  ShoppingBag,
  Compass,
  Settings,
  Search,
  Bell,
  Sparkles,
  Wallet,
  TrendingUp,
  CreditCard,
  BarChart3,
  PieChart,
  ArrowUpRight,
  MoreHorizontal,
  Activity,
  ChevronRight,
} from "lucide-react";
import topPNG from "@/assets/images/toppng.png";
import BG from "@/assets/images/BG.png";
// import LiquidGlass from "@/lib/LiquidGlass";
import LiquidGlassDock from "@/lib/LiquidGlassDock";
import Switcher from "@/lib/Switcher";
import Navi from "@/lib/Navi";
import LiquidGlassDockBottom from "@/lib/LiquidGlassDockbottom";
import { LiquidGlass } from "@specy/liquid-glass-react";

export default function StoreDashboard() {
  const USERNAME = "MEHRAD";
  const imageURL = "/images/Wallpaper.jpg";
  const [activeView, setActiveView] = useState("Dashboard");
  const [mounted, setMounted] = useState(false);

  const glassStyle = {
    depth: 20,
    segments: 86,
    radius: 20,
    tint: null,
    reflectivity: 0.9,
    thickness: 50,
    dispersion: 5,
    roughness: 0.2,
  };

  const sidebarItems = useMemo(
    () => [
      { title: "Dashboard", icon: Home },
      { title: "CRM", icon: User },
      { title: "ERP", icon: Layers3 },
      { title: "Commerce", icon: ShoppingBag },
      { title: "Analytics", icon: Compass },
      { title: "Settings", icon: Settings },
    ],
    []
  );

  useEffect(() => {
    setMounted(true);
  });

  if (!mounted) {
    return (
      <div className="flex items-center justify-center bg-black p-4 font-semibold font-ans min-h-screen">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="relative h-screen overflow-hidden bg-black">
      <div
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{ backgroundImage: `url(${imageURL})` }}
      />

      <div className="absolute inset-0 bg-black/10" />
      <div className="absolute -left-37.5 -top-37.5 h-105 w-105 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-50 -right-37.5 h-125 w-125 rounded-full bg-white/10 blur-3xl" />
      {/* <Switcher /> */}
      <div className="relative z-20 flex h-screen items-center justify-center overflow-hidden px-2 sm:px-4 lg:px-8">
        <div className="flex w-full max-w-500 items-center justify-center gap-3 lg:gap-8">
          <div className="hidden lg:flex">
            {/* <SideDock
              items={sidebarItems}
              activeView={activeView}
              setActiveView={setActiveView}
            /> */}
            <LiquidGlassDock
              items={sidebarItems}
              activeView={activeView}
              setActiveView={setActiveView}
            />
            {/* <LiquidGlass glassStyle={glassStyle}>
              Hello Liquid Glass!
            </LiquidGlass> */}
          </div>

          <Navi />

          <motion.div
            layout
            className="relative flex h-[96vh] max-h-290 w-full max-w-400 overflow-hidden rounded-[40px] border-t border-l border-white/60 bg-white shadow-[0_20px_80px_rgba(0,0,0,0.30)] backdrop-blur-lg before:absolute before:inset-0 before:bg-linear-to-br before:from-white/20 before:via-transparent before:to-transparent before:opacity-40 before:pointer-events-none sm:h-[92vh] sm:rounded-[45px] lg:rounded-[60px]"
          >
            <div className="absolute inset-0 bg-linear-to-br from-white/10 via-white/3 to-transparent" />
            <div className="relative z-10 flex w-full flex-col overflow-hidden">
              <TopBar USERNAME={USERNAME} />

              <div
                className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-24 pt-4 sm:px-5 lg:px-8"
                style={{ scrollbarWidth: "none" }}
              >
                <AnimatePresence mode="wait">
                  {activeView === "CRM" ? (
                    <motion.div
                      key="dashboard"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <DashboardView />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="crm"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.35 }}
                    >
                      <CRMView />
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="mt-10 flex items-center justify-center gap-2 text-xs text-gray-700">
                  2026 ©. All rights reserved.
                </div>
                <div className="absolute -bottom-0.5 right-0">
                  <svg
                    width="150"
                    height="150"
                    viewBox="0 0 65 65"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M59.175 40.1489C57.8866 44.6421 55.4842 48.7369 52.1906 52.0536C48.897 55.3703 44.819 57.8012 40.335 59.121"
                      stroke="black"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 lg:hidden">
        {/* <MobileDock
          items={sidebarItems}
          activeView={activeView}
          setActiveView={setActiveView}
        /> */}
        <LiquidGlassDockBottom />
      </div>
    </div>
  );
}

/* -------------------------- */
/* TOPBAR */
/* -------------------------- */

const TopBar = ({ USERNAME }) => {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 px-4 py-4 md:flex-row md:items-center md:justify-between lg:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
          <Sparkles className="text-white" size={22} />
        </div>

        <div>
          <span className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            👋{USERNAME} ,سلام
          </span>
          <p className="text-sm text-white/50">
            داشبورد اختصاصی مدیریت مشتریان کافه&zwnj;قسطی
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 flex-1 min-w-45 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 backdrop-blur-2xl sm:min-w-65">
          <Search size={18} className="text-white/50" />
          <input
            placeholder="Search..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
          />
        </div>

        <button className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white">
          <Bell size={20} />
        </button>
      </div>
    </div>
  );
};

/* -------------------------- */
/* DASHBOARD */
/* -------------------------- */

const DashboardView = () => {
  return (
    <div className="space-y-6">
      <HeroSection />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <MiniStatCard title="Revenue" />
        <MiniStatCard title="Clients" />
        <MiniStatCard title="Growth" />
      </div>
    </div>
  );
};

const HeroSection = () => {
  return (
    <GlassCard className="p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs text-white/70">
            <Sparkles size={14} />
            Apple Vision Pro UI
          </div>

          <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-6xl">
            Floating spatial business workspace.
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
            Adaptive glassmorphism interface inspired by visionOS with floating
            windows and immersive layouts.
          </p>
        </div>

        <Image src={topPNG} alt="topPNG" loading="eager" width={160} />

        {/* <button className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-white px-6 text-sm font-medium text-black">
          Open Workspace
          <ArrowUpRight size={18} />
        </button> */}
      </div>
    </GlassCard>
  );
};

/* -------------------------- */
/* CRM VIEW */
/* -------------------------- */

const CRMView = () => {
  return (
    <div className="space-y-6">
      <HeroSection />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_0.9fr]">
        <GlassCard className="p-6 sm:p-8 lg:p-7">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl lg:text-4xl">
                <span>به داشبورد مدیریت کافه&zwnj;قسطی خوش آمدید</span>
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/60 sm:text-base">
                Welcome to the Installment Cafe Management Dashboard.
              </p>
            </div>
          </div>
          <div className="mt-0">
            <Image src={topPNG} alt="topPNG" loading="eager" width={210} />
          </div>
        </GlassCard>

        {/* <GlassCard className="p-6 sm:p-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/50">Financial Overview</p>

              <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                $284,430
              </h2>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white/70">
                <TrendingUp size={16} />
                +18.4% this month
              </div>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10">
              <Wallet className="text-white" size={28} />
            </div>
          </div>

          <Image src={topPNG} alt="topPNG" loading="eager" width={190} />

          <div className="mt-12 flex h-45 items-end gap-3">
            {[30, 55, 45, 70, 90, 65, 85].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-[20px] bg-linear-to-t from-white/30 to-white"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </GlassCard> */}

        <GlassCard className="p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/50">Payment Cards</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">
                Banking
              </h3>
            </div>
            <CreditCard className="text-white" size={28} />
          </div>

          {/* <div className="mt-8 space-y-5">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="rounded-[28px] border border-white/10 bg-linear-to-br from-white/15 to-white/3 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Vision Bank</span>
                  <MoreHorizontal className="text-white/40" />
                </div>

                <div className="mt-10">
                  <p className="text-sm text-white/40">Balance</p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">
                    $24,200
                  </h2>
                </div>
              </div>
            ))}
          </div> */}
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <AnalyticsCard />
        <ExpensesCard />
        <TransactionsCard />
      </div>
    </div>
  );
};

/* -------------------------- */
/* SMALL CARDS */
/* -------------------------- */

const MiniStatCard = ({ title }) => {
  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/50">{title}</p>
          <h3 className="mt-3 text-3xl font-semibold text-white">24.8K</h3>
          <p className="mt-2 text-sm text-white/50">Updated live</p>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
          <Activity className="text-white" size={22} />
        </div>
      </div>
    </GlassCard>
  );
};

const AnalyticsCard = () => {
  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/50">Analytics</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            Revenue Flow
          </h3>
        </div>
        <BarChart3 className="text-white" size={26} />
      </div>

      <div className="mt-8 flex h-35 items-end gap-3">
        {[40, 65, 35, 80, 75].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-[18px] bg-white/80"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </GlassCard>
  );
};

const ExpensesCard = () => {
  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/50">Expenses</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            Distribution
          </h3>
        </div>
        <PieChart className="text-white" size={26} />
      </div>

      <div className="mt-10 flex justify-center">
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-18 border-white/20">
          <div className="absolute inset-0 rounded-full border-t-18 border-white" />
          <span className="text-3xl font-semibold text-white">72%</span>
        </div>
      </div>
    </GlassCard>
  );
};

const TransactionsCard = () => {
  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/50">Transactions</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">
            Recent Payments
          </h3>
        </div>
        <ChevronRight className="text-white/40" />
      </div>

      <div className="mt-8 space-y-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/4 px-4 py-4"
          >
            <div>
              <h4 className="text-sm text-white">Enterprise Invoice</h4>
              <p className="mt-1 text-xs text-white/45">Processed</p>
            </div>
            <span className="text-white">+$4,200</span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

/* -------------------------- */
/* GLASS CARD */
/* -------------------------- */

const GlassCard = ({ children, className = "" }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border border-white/10 bg-black/55 backdrop-blur- shadow-[0_15px_60px_rgba(0,0,0,0.25)] sm:rounded-4xl lg:rounded-[38px] ${className}`}
    >
      <div className="absolute inset-0 bg-linear-to-br from-white/0 via-white/ to-transparent" />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/* -------------------------- */
/* DESKTOP SIDEBAR */
/* -------------------------- */

const SideDock = ({ items, activeView, setActiveView }) => {
  return (
    <div className="flex h-auto w-20 flex-col items-center justify-between rounded-[56px] border-t border-l border-white/60 bg-[#F5F5F5]/60 shadow-[0_20px_80px_rgba(0,0,0,0.30)] px-0 py-3 backdrop-blur-xl">
      <div className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.title;
          return (
            <button
              key={item.title}
              title={item.title}
              onClick={() => setActiveView(item.title)}
              className={`flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300 cursor-pointer ${
                isActive
                  ? "bg-white/20 text-white scale-110"
                  : "bg-transparent text-white/60 hover:text-white hover:scale-105"
              }`}
            >
              <Icon size={30} />
            </button>
          );
        })}
      </div>

      <div className="h-14 w-14 mt-2 overflow-hidden rounded-2xl border border-white/10 cursor-pointer">
        <img
          src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop"
          alt="profile"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
};

/* -------------------------- */
/* MOBILE DOCK */
/* -------------------------- */

const MobileDock = ({ items, activeView, setActiveView }) => {
  return (
    <div className="flex items-center gap-2 rounded-[28px] border border-white/10 bg-white/8 px-3 py-2 backdrop-blur-[45px]">
      {items.slice(0, 10).map((item, index) => {
        const Icon = item.icon;
        const isActive = activeView === item.title;
        return (
          <button
            key={index}
            onClick={() => setActiveView(item.title)}
            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-all ${
              isActive ? "bg-white text-black" : "bg-white/4 text-white"
            }`}
          >
            <Icon size={20} />
          </button>
        );
      })}
    </div>
  );
};

// const AppleIcons = () => {
//   return (
//     <div className="appleIcons">
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M20 9.838c0-.502-.25-.97-.668-1.248l-6.5-4.333c-.504-.336-1.16-.336-1.664 0l-6.5 4.333C4.251 8.868 4 9.336 4 9.838V18.5c0 .828.672 1.5 1.5 1.5h3v-3.5c0-1.933 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5V20h3c.828 0 1.5-.672 1.5-1.5V9.838zm2 8.662c0 1.933-1.567 3.5-3.5 3.5h-5v-5.5c0-.829-.672-1.5-1.5-1.5s-1.5.671-1.5 1.5V22h-5C3.567 22 2 20.433 2 18.5V9.838c0-1.17.585-2.263 1.559-2.912l6.5-4.333c1.175-.784 2.707-.784 3.882 0l6.5 4.333C21.415 7.575 22 8.668 22 9.838V18.5z"></path>
//           </g>
//         </svg>
//       </div>
//       <div class="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z"></path>
//           </g>
//         </svg>
//       </div>
//       <div class="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M19.993 9.042C19.48 5.017 16.054 2 11.996 2s-7.49 3.021-7.999 7.051L2.866 18H7.1c.463 2.282 2.481 4 4.9 4s4.437-1.718 4.9-4h4.236l-1.143-8.958zM12 20c-1.306 0-2.417-.835-2.829-2h5.658c-.412 1.165-1.523 2-2.829 2zm-6.866-4l.847-6.698C6.364 6.272 8.941 4 11.996 4s5.627 2.268 6.013 5.295L18.864 16H5.134z"></path>
//           </g>
//         </svg>
//       </div>
//       <div class="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M10 4c-1.105 0-2 .9-2 2s.895 2 2 2 2-.9 2-2-.895-2-2-2zM6 6c0-2.21 1.791-4 4-4s4 1.79 4 4-1.791 4-4 4-4-1.79-4-4zm13 4v3h2v-3h3V8h-3V5h-2v3h-3v2h3zM3.651 19h12.698c-.337-1.8-1.023-3.21-1.945-4.19C13.318 13.65 11.838 13 10 13s-3.317.65-4.404 1.81c-.922.98-1.608 2.39-1.945 4.19zm.486-5.56C5.627 11.85 7.648 11 10 11s4.373.85 5.863 2.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H1.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46z"></path>
//           </g>
//         </svg>
//       </div>
//       <div class="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M20.7 11.7c0-4.48-3.844-8.2-8.699-8.2-4.854 0-8.698 3.72-8.698 8.2v.015l-.001.014c-.02.667.09 1.225.25 1.767.083.28.176.545.276.839.098.285.202.595.288.918.177.663.284 1.401.156 2.271-.086.582-.274 1.191-.582 1.855 1.264.375 2.55.053 4.013-.599l.455-.203.437.242c1.07.594 1.917 1.08 3.406 1.08 4.855 0 8.7-3.72 8.7-8.199zm2 0c0 5.683-4.84 10.2-10.699 10.2-1.784 0-2.96-.555-3.95-1.095-1.876.768-4.02 1.2-6.245-.075l-.885-.505.524-.875c.54-.904.77-1.581.848-2.118.078-.526.02-.98-.11-1.463-.066-.25-.15-.502-.247-.788-.095-.277-.204-.59-.301-.92-.199-.674-.36-1.449-.332-2.39C1.322 6.002 6.154 1.5 12.002 1.5c5.859 0 10.7 4.518 10.7 10.2z"></path>
//           </g>
//         </svg>
//       </div>
//       <div class="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M5.651 19h12.698c-.337-1.8-1.023-3.21-1.945-4.19C15.318 13.65 13.838 13 12 13s-3.317.65-4.404 1.81c-.922.98-1.608 2.39-1.945 4.19zm.486-5.56C7.627 11.85 9.648 11 12 11s4.373.85 5.863 2.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H3.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46zM12 4c-1.105 0-2 .9-2 2s.895 2 2 2 2-.9 2-2-.895-2-2-2zM8 6c0-2.21 1.791-4 4-4s4 1.79 4 4-1.791 4-4 4-4-1.79-4-4z"></path>
//           </g>
//         </svg>
//       </div>
//       <div class="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
//         >
//           <g>
//             <path d="M3.75 12c0-4.56 3.69-8.25 8.25-8.25s8.25 3.69 8.25 8.25-3.69 8.25-8.25 8.25S3.75 16.56 3.75 12zM12 1.75C6.34 1.75 1.75 6.34 1.75 12S6.34 22.25 12 22.25 22.25 17.66 22.25 12 17.66 1.75 12 1.75zm-4.75 11.5c.69 0 1.25-.56 1.25-1.25s-.56-1.25-1.25-1.25S6 11.31 6 12s.56 1.25 1.25 1.25zm9.5 0c.69 0 1.25-.56 1.25-1.25s-.56-1.25-1.25-1.25-1.25.56-1.25 1.25.56 1.25 1.25 1.25zM13.25 12c0 .69-.56 1.25-1.25 1.25s-1.25-.56-1.25-1.25.56-1.25 1.25-1.25 1.25.56 1.25 1.25z"></path>
//           </g>
//         </svg>
//       </div>
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
//           data-testid="icon"
//         >
//           <g>
//             <path d="M3 4.5C3 3.12 4.12 2 5.5 2h13C19.88 2 21 3.12 21 4.5v15c0 1.38-1.12 2.5-2.5 2.5h-13C4.12 22 3 20.88 3 19.5v-15zM5.5 4c-.28 0-.5.22-.5.5v15c0 .28.22.5.5.5h13c.28 0 .5-.22.5-.5v-15c0-.28-.22-.5-.5-.5h-13zM16 10H8V8h8v2zm-8 2h8v2H8v-2z"></path>
//           </g>
//         </svg>
//       </div>
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
//           data-testid="icon"
//         >
//           <g>
//             <path d="M7.501 19.917L7.471 21H.472l.029-1.027c.184-6.618 3.736-8.977 7-8.977.963 0 1.95.212 2.87.672-.444.478-.851 1.03-1.212 1.656-.507-.204-1.054-.329-1.658-.329-2.767 0-4.57 2.223-4.938 6.004H7.56c-.023.302-.05.599-.059.917zm15.998.056L23.528 21H9.472l.029-1.027c.184-6.618 3.736-8.977 7-8.977s6.816 2.358 7 8.977zM21.437 19c-.367-3.781-2.17-6.004-4.938-6.004s-4.57 2.223-4.938 6.004h9.875zm-4.938-9c-.799 0-1.527-.279-2.116-.73-.836-.64-1.384-1.638-1.384-2.77 0-1.93 1.567-3.5 3.5-3.5s3.5 1.57 3.5 3.5c0 1.132-.548 2.13-1.384 2.77-.589.451-1.317.73-2.116.73zm-1.5-3.5c0 .827.673 1.5 1.5 1.5s1.5-.673 1.5-1.5-.673-1.5-1.5-1.5-1.5.673-1.5 1.5zM7.5 3C9.433 3 11 4.57 11 6.5S9.433 10 7.5 10 4 8.43 4 6.5 5.567 3 7.5 3zm0 2C6.673 5 6 5.673 6 6.5S6.673 8 7.5 8 9 7.327 9 6.5 8.327 5 7.5 5z"></path>
//           </g>
//         </svg>
//       </div>
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
//           data-testid="icon"
//         >
//           <g>
//             <path d="M8.52 3.59c.8-1.1 2.04-1.84 3.48-1.84s2.68.74 3.49 1.84c1.34-.21 2.74.14 3.76 1.16s1.37 2.42 1.16 3.77c1.1.8 1.84 2.04 1.84 3.48s-.74 2.68-1.84 3.48c.21 1.34-.14 2.75-1.16 3.77s-2.42 1.37-3.76 1.16c-.8 1.1-2.05 1.84-3.49 1.84s-2.68-.74-3.48-1.84c-1.34.21-2.75-.14-3.77-1.16-1.01-1.02-1.37-2.42-1.16-3.77-1.09-.8-1.84-2.04-1.84-3.48s.75-2.68 1.84-3.48c-.21-1.35.14-2.75 1.16-3.77s2.43-1.37 3.77-1.16zm3.48.16c-.85 0-1.66.53-2.12 1.43l-.38.77-.82-.27c-.96-.32-1.91-.12-2.51.49-.6.6-.8 1.54-.49 2.51l.27.81-.77.39c-.9.46-1.43 1.27-1.43 2.12s.53 1.66 1.43 2.12l.77.39-.27.81c-.31.97-.11 1.91.49 2.51.6.61 1.55.81 2.51.49l.82-.27.38.77c.46.9 1.27 1.43 2.12 1.43s1.66-.53 2.12-1.43l.39-.77.82.27c.96.32 1.9.12 2.51-.49.6-.6.8-1.55.48-2.51l-.26-.81.76-.39c.91-.46 1.43-1.27 1.43-2.12s-.52-1.66-1.43-2.12l-.77-.39.27-.81c.32-.97.12-1.91-.48-2.51-.61-.61-1.55-.81-2.51-.49l-.82.27-.39-.77c-.46-.9-1.27-1.43-2.12-1.43zm4.74 5.68l-6.2 6.77-3.74-3.74 1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36z"></path>
//           </g>
//         </svg>
//       </div>
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
//           data-testid="icon"
//         >
//           <g>
//             <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z"></path>
//           </g>
//         </svg>
//       </div>
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
//           data-testid="icon"
//         >
//           <g>
//             <path d="M1.996 5.5c0-1.38 1.119-2.5 2.5-2.5h15c1.38 0 2.5 1.12 2.5 2.5v13c0 1.38-1.12 2.5-2.5 2.5h-15c-1.381 0-2.5-1.12-2.5-2.5v-13zm2.5-.5c-.277 0-.5.22-.5.5v13c0 .28.223.5.5.5h15c.276 0 .5-.22.5-.5v-13c0-.28-.224-.5-.5-.5h-15zm8.085 5H8.996V8h7v7h-2v-3.59l-5.293 5.3-1.415-1.42L12.581 10z"></path>
//           </g>
//         </svg>
//       </div>
//       <div className="css-175oi2r">
//         <svg
//           viewBox="0 0 24 24"
//           aria-hidden="true"
//           class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
//           data-testid="icon"
//         >
//           <g>
//             <path d="M10.54 1.75h2.92l1.57 2.36c.11.17.32.25.53.21l2.53-.59 2.17 2.17-.58 2.54c-.05.2.04.41.21.53l2.36 1.57v2.92l-2.36 1.57c-.17.12-.26.33-.21.53l.58 2.54-2.17 2.17-2.53-.59c-.21-.04-.42.04-.53.21l-1.57 2.36h-2.92l-1.58-2.36c-.11-.17-.32-.25-.52-.21l-2.54.59-2.17-2.17.58-2.54c.05-.2-.03-.41-.21-.53l-2.35-1.57v-2.92L4.1 8.97c.18-.12.26-.33.21-.53L3.73 5.9 5.9 3.73l2.54.59c.2.04.41-.04.52-.21l1.58-2.36zm1.07 2l-.98 1.47C10.05 6.08 9 6.5 7.99 6.27l-1.46-.34-.6.6.33 1.46c.24 1.01-.18 2.07-1.05 2.64l-1.46.98v.78l1.46.98c.87.57 1.29 1.63 1.05 2.64l-.33 1.46.6.6 1.46-.34c1.01-.23 2.06.19 2.64 1.05l.98 1.47h.78l.97-1.47c.58-.86 1.63-1.28 2.65-1.05l1.45.34.61-.6-.34-1.46c-.23-1.01.18-2.07 1.05-2.64l1.47-.98v-.78l-1.47-.98c-.87-.57-1.28-1.63-1.05-2.64l.34-1.46-.61-.6-1.45.34c-1.02.23-2.07-.19-2.65-1.05l-.97-1.47h-.78zM12 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5c.82 0 1.5-.67 1.5-1.5s-.68-1.5-1.5-1.5zM8.5 12c0-1.93 1.56-3.5 3.5-3.5 1.93 0 3.5 1.57 3.5 3.5s-1.57 3.5-3.5 3.5c-1.94 0-3.5-1.57-3.5-3.5z"></path>
//           </g>
//         </svg>
//       </div>
//     </div>
//   );
// };

const AppleIcons = () => {
  return (
    <div className="appleIcons">
      {/* Home icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M20 9.838c0-.502-.25-.97-.668-1.248l-6.5-4.333c-.504-.336-1.16-.336-1.664 0l-6.5 4.333C4.251 8.868 4 9.336 4 9.838V18.5c0 .828.672 1.5 1.5 1.5h3v-3.5c0-1.933 1.567-3.5 3.5-3.5s3.5 1.567 3.5 3.5V20h3c.828 0 1.5-.672 1.5-1.5V9.838zm2 8.662c0 1.933-1.567 3.5-3.5 3.5h-5v-5.5c0-.829-.672-1.5-1.5-1.5s-1.5.671-1.5 1.5V22h-5C3.567 22 2 20.433 2 18.5V9.838c0-1.17.585-2.263 1.559-2.912l6.5-4.333c1.175-.784 2.707-.784 3.882 0l6.5 4.333C21.415 7.575 22 8.668 22 9.838V18.5z" />
          </g>
        </svg>
      </div>

      {/* Search icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z" />
          </g>
        </svg>
      </div>

      {/* Notifications icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M19.993 9.042C19.48 5.017 16.054 2 11.996 2s-7.49 3.021-7.999 7.051L2.866 18H7.1c.463 2.282 2.481 4 4.9 4s4.437-1.718 4.9-4h4.236l-1.143-8.958zM12 20c-1.306 0-2.417-.835-2.829-2h5.658c-.412 1.165-1.523 2-2.829 2zm-6.866-4l.847-6.698C6.364 6.272 8.941 4 11.996 4s5.627 2.268 6.013 5.295L18.864 16H5.134z" />
          </g>
        </svg>
      </div>

      {/* Profile (add user) icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M10 4c-1.105 0-2 .9-2 2s.895 2 2 2 2-.9 2-2-.895-2-2-2zM6 6c0-2.21 1.791-4 4-4s4 1.79 4 4-1.791 4-4 4-4-1.79-4-4zm13 4v3h2v-3h3V8h-3V5h-2v3h-3v2h3zM3.651 19h12.698c-.337-1.8-1.023-3.21-1.945-4.19C13.318 13.65 11.838 13 10 13s-3.317.65-4.404 1.81c-.922.98-1.608 2.39-1.945 4.19zm.486-5.56C5.627 11.85 7.648 11 10 11s4.373.85 5.863 2.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H1.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46z" />
          </g>
        </svg>
      </div>

      {/* Messages icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M20.7 11.7c0-4.48-3.844-8.2-8.699-8.2-4.854 0-8.698 3.72-8.698 8.2v.015l-.001.014c-.02.667.09 1.225.25 1.767.083.28.176.545.276.839.098.285.202.595.288.918.177.663.284 1.401.156 2.271-.086.582-.274 1.191-.582 1.855 1.264.375 2.55.053 4.013-.599l.455-.203.437.242c1.07.594 1.917 1.08 3.406 1.08 4.855 0 8.7-3.72 8.7-8.199zm2 0c0 5.683-4.84 10.2-10.699 10.2-1.784 0-2.96-.555-3.95-1.095-1.876.768-4.02 1.2-6.245-.075l-.885-.505.524-.875c.54-.904.77-1.581.848-2.118.078-.526.02-.98-.11-1.463-.066-.25-.15-.502-.247-.788-.095-.277-.204-.59-.301-.92-.199-.674-.36-1.449-.332-2.39C1.322 6.002 6.154 1.5 12.002 1.5c5.859 0 10.7 4.518 10.7 10.2z" />
          </g>
        </svg>
      </div>

      {/* Profile (single user) icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M5.651 19h12.698c-.337-1.8-1.023-3.21-1.945-4.19C15.318 13.65 13.838 13 12 13s-3.317.65-4.404 1.81c-.922.98-1.608 2.39-1.945 4.19zm.486-5.56C7.627 11.85 9.648 11 12 11s4.373.85 5.863 2.44c1.477 1.58 2.366 3.8 2.632 6.46l.11 1.1H3.395l.11-1.1c.266-2.66 1.155-4.88 2.632-6.46zM12 4c-1.105 0-2 .9-2 2s.895 2 2 2 2-.9 2-2-.895-2-2-2zM8 6c0-2.21 1.791-4 4-4s4 1.79 4 4-1.791 4-4 4-4-1.79-4-4z" />
          </g>
        </svg>
      </div>

      {/* More options (circle dots) icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-lwhw9o r-cnnz9e"
        >
          <g>
            <path d="M3.75 12c0-4.56 3.69-8.25 8.25-8.25s8.25 3.69 8.25 8.25-3.69 8.25-8.25 8.25S3.75 16.56 3.75 12zM12 1.75C6.34 1.75 1.75 6.34 1.75 12S6.34 22.25 12 22.25 22.25 17.66 22.25 12 17.66 1.75 12 1.75zm-4.75 11.5c.69 0 1.25-.56 1.25-1.25s-.56-1.25-1.25-1.25S6 11.31 6 12s.56 1.25 1.25 1.25zm9.5 0c.69 0 1.25-.56 1.25-1.25s-.56-1.25-1.25-1.25-1.25.56-1.25 1.25.56 1.25 1.25 1.25zM13.25 12c0 .69-.56 1.25-1.25 1.25s-1.25-.56-1.25-1.25.56-1.25 1.25-1.25 1.25.56 1.25 1.25z" />
          </g>
        </svg>
      </div>

      {/* Lists icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
          data-testid="icon"
        >
          <g>
            <path d="M3 4.5C3 3.12 4.12 2 5.5 2h13C19.88 2 21 3.12 21 4.5v15c0 1.38-1.12 2.5-2.5 2.5h-13C4.12 22 3 20.88 3 19.5v-15zM5.5 4c-.28 0-.5.22-.5.5v15c0 .28.22.5.5.5h13c.28 0 .5-.22.5-.5v-15c0-.28-.22-.5-.5-.5h-13zM16 10H8V8h8v2zm-8 2h8v2H8v-2z" />
          </g>
        </svg>
      </div>

      {/* Communities icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
          data-testid="icon"
        >
          <g>
            <path d="M7.501 19.917L7.471 21H.472l.029-1.027c.184-6.618 3.736-8.977 7-8.977.963 0 1.95.212 2.87.672-.444.478-.851 1.03-1.212 1.656-.507-.204-1.054-.329-1.658-.329-2.767 0-4.57 2.223-4.938 6.004H7.56c-.023.302-.05.599-.059.917zm15.998.056L23.528 21H9.472l.029-1.027c.184-6.618 3.736-8.977 7-8.977s6.816 2.358 7 8.977zM21.437 19c-.367-3.781-2.17-6.004-4.938-6.004s-4.57 2.223-4.938 6.004h9.875zm-4.938-9c-.799 0-1.527-.279-2.116-.73-.836-.64-1.384-1.638-1.384-2.77 0-1.93 1.567-3.5 3.5-3.5s3.5 1.57 3.5 3.5c0 1.132-.548 2.13-1.384 2.77-.589.451-1.317.73-2.116.73zm-1.5-3.5c0 .827.673 1.5 1.5 1.5s1.5-.673 1.5-1.5-.673-1.5-1.5-1.5-1.5.673-1.5 1.5zM7.5 3C9.433 3 11 4.57 11 6.5S9.433 10 7.5 10 4 8.43 4 6.5 5.567 3 7.5 3zm0 2C6.673 5 6 5.673 6 6.5S6.673 8 7.5 8 9 7.327 9 6.5 8.327 5 7.5 5z" />
          </g>
        </svg>
      </div>

      {/* Verified icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
          data-testid="icon"
        >
          <g>
            <path d="M8.52 3.59c.8-1.1 2.04-1.84 3.48-1.84s2.68.74 3.49 1.84c1.34-.21 2.74.14 3.76 1.16s1.37 2.42 1.16 3.77c1.1.8 1.84 2.04 1.84 3.48s-.74 2.68-1.84 3.48c.21 1.34-.14 2.75-1.16 3.77s-2.42 1.37-3.76 1.16c-.8 1.1-2.05 1.84-3.49 1.84s-2.68-.74-3.48-1.84c-1.34.21-2.75-.14-3.77-1.16-1.01-1.02-1.37-2.42-1.16-3.77-1.09-.8-1.84-2.04-1.84-3.48s.75-2.68 1.84-3.48c-.21-1.35.14-2.75 1.16-3.77s2.43-1.37 3.77-1.16zm3.48.16c-.85 0-1.66.53-2.12 1.43l-.38.77-.82-.27c-.96-.32-1.91-.12-2.51.49-.6.6-.8 1.54-.49 2.51l.27.81-.77.39c-.9.46-1.43 1.27-1.43 2.12s.53 1.66 1.43 2.12l.77.39-.27.81c-.31.97-.11 1.91.49 2.51.6.61 1.55.81 2.51.49l.82-.27.38.77c.46.9 1.27 1.43 2.12 1.43s1.66-.53 2.12-1.43l.39-.77.82.27c.96.32 1.9.12 2.51-.49.6-.6.8-1.55.48-2.51l-.26-.81.76-.39c.91-.46 1.43-1.27 1.43-2.12s-.52-1.66-1.43-2.12l-.77-.39.27-.81c.32-.97.12-1.91-.48-2.51-.61-.61-1.55-.81-2.51-.49l-.82.27-.39-.77c-.46-.9-1.27-1.43-2.12-1.43zm4.74 5.68l-6.2 6.77-3.74-3.74 1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36z" />
          </g>
        </svg>
      </div>

      {/* Bookmarks icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
          data-testid="icon"
        >
          <g>
            <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z" />
          </g>
        </svg>
      </div>

      {/* External link icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
          data-testid="icon"
        >
          <g>
            <path d="M1.996 5.5c0-1.38 1.119-2.5 2.5-2.5h15c1.38 0 2.5 1.12 2.5 2.5v13c0 1.38-1.12 2.5-2.5 2.5h-15c-1.381 0-2.5-1.12-2.5-2.5v-13zm2.5-.5c-.277 0-.5.22-.5.5v13c0 .28.223.5.5.5h15c.276 0 .5-.22.5-.5v-13c0-.28-.224-.5-.5-.5h-15zm8.085 5H8.996V8h7v7h-2v-3.59l-5.293 5.3-1.415-1.42L12.581 10z" />
          </g>
        </svg>
      </div>

      {/* Settings icon */}
      <div className="css-175oi2r">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-1nao33i r-1q142lx r-1kihuf0 r-1472mwg r-di8nfa r-lrsllp"
          data-testid="icon"
        >
          <g>
            <path d="M10.54 1.75h2.92l1.57 2.36c.11.17.32.25.53.21l2.53-.59 2.17 2.17-.58 2.54c-.05.2.04.41.21.53l2.36 1.57v2.92l-2.36 1.57c-.17.12-.26.33-.21.53l.58 2.54-2.17 2.17-2.53-.59c-.21-.04-.42.04-.53.21l-1.57 2.36h-2.92l-1.58-2.36c-.11-.17-.32-.25-.52-.21l-2.54.59-2.17-2.17.58-2.54c.05-.2-.03-.41-.21-.53l-2.35-1.57v-2.92L4.1 8.97c.18-.12.26-.33.21-.53L3.73 5.9 5.9 3.73l2.54.59c.2.04.41-.04.52-.21l1.58-2.36zm1.07 2l-.98 1.47C10.05 6.08 9 6.5 7.99 6.27l-1.46-.34-.6.6.33 1.46c.24 1.01-.18 2.07-1.05 2.64l-1.46.98v.78l1.46.98c.87.57 1.29 1.63 1.05 2.64l-.33 1.46.6.6 1.46-.34c1.01-.23 2.06.19 2.64 1.05l.98 1.47h.78l.97-1.47c.58-.86 1.63-1.28 2.65-1.05l1.45.34.61-.6-.34-1.46c-.23-1.01.18-2.07 1.05-2.64l1.47-.98v-.78l-1.47-.98c-.87-.57-1.28-1.63-1.05-2.64l.34-1.46-.61-.6-1.45.34c-1.02.23-2.07-.19-2.65-1.05l-.97-1.47h-.78zM12 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5c.82 0 1.5-.67 1.5-1.5s-.68-1.5-1.5-1.5zM8.5 12c0-1.93 1.56-3.5 3.5-3.5 1.93 0 3.5 1.57 3.5 3.5s-1.57 3.5-3.5 3.5c-1.94 0-3.5-1.57-3.5-3.5z" />
          </g>
        </svg>
      </div>
    </div>
  );
};
