import React from "react";
import {
  Sliders,
  Sun,
  Moon,
  Sparkles,
  Bell,
  ToggleRight,
  Layout,
  ShieldAlert,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

export const SettingsView = ({
  glassStyle,
  setGlassStyle,
  wallpapers,
  activeWallpaper,
  setActiveWallpaper,
}) => {
  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";
  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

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
              <p className={`text-[10px] ${textTertiary}`}>
                میزان مات شدن عناصر پشتی شیشه را جهت خوانایی بهتر متون کنترل
                می‌کند.
              </p>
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
              <p className={`text-[10px] ${textTertiary}`}>
                فاصله سایه شیشه را جهت القای حس شناور بودن پنجره‌ها در فضا تنظیم
                می‌کند.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  شدت انعکاس نور روی لبه‌ها (Specular Reflectivity):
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
              <p className={`text-[10px] ${textTertiary}`}>
                درخشندگی و بازتاب خیره‌کننده نور روی فریم لبه‌های شیشه را
                شبیه‌سازی می‌کند.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  ضخامت فریم دور شیشه (Frame Thickness):
                </span>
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
              <p className={`text-[10px] ${textTertiary}`}>
                پهنای مرز Specular اطراف شیشه شبیه‌سازی شده اپل ویژن پرو.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className={textSecondary}>
                  زبری و بافت دانه‌دانه شیشه (Glass Roughness/Grain):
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
              <p className={`text-[10px] ${textTertiary}`}>
                افزودن نویز ریز و مات فیزیکی شبیه شیشه‌های سنباده خورده طبیعی به
                پنل‌ها.
              </p>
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
              <button
                onClick={() => handleThemePreset("dark")}
                className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  glassStyle.theme === "dark"
                    ? "bg-[#0D6FFF] hover:bg-blue-600 text-white border-indigo-500"
                    : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC]"
                }`}
              >
                <Moon size={14} />
                تیره فضایی
              </button>

              <button
                onClick={() => handleThemePreset("light")}
                className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  glassStyle.theme === "light"
                    ? "bg-[#0D6FFF] hover:bg-blue-600 text-white border-indigo-500"
                    : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC]"
                }`}
              >
                <Sun size={14} />
                روشن متالیک
              </button>

              <button
                onClick={() => handleThemePreset("tinted")}
                className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  glassStyle.theme === "tinted"
                    ? "bg-[#0D6FFF] hover:bg-blue-600 text-white border-indigo-500"
                    : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC]"
                }`}
              >
                <Sparkles size={14} />
                بنفش فضایی
              </button>

              <button
                onClick={() => handleThemePreset("white_light")}
                className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  glassStyle.theme === "white_light"
                    ? "bg-[#0D6FFF] hover:bg-blue-600 text-white border-indigo-500"
                    : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC]"
                }`}
              >
                <Sun size={14} className="text-amber-500" />
                سفید لایت
              </button>

              <button
                onClick={() => handleThemePreset("ice")}
                className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  glassStyle.theme === "ice"
                    ? "bg-[#0D6FFF] hover:bg-blue-600 text-white border-indigo-500"
                    : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC]"
                }`}
              >
                <Sparkles size={14} className="text-sky-400" />
                تم یخی
              </button>

              <button
                onClick={() => handleThemePreset("dark_glass")}
                className={`p-2 rounded-xl border text-[11px] font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                  glassStyle.theme === "dark_glass"
                    ? "bg-[#0D6FFF] hover:bg-blue-600 text-white border-indigo-500"
                    : "bg-[#DDDDDD] border-white/10 text-[#0D0D0D] hover:bg-[#DCDCDC]"
                }`}
              >
                <Moon size={14} className="text-slate-500" />
                تیره شیشه‌ای
              </button>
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
              تغییر تصویر محیط (Wallpaper)
            </h3>

            <div className="grid grid-cols-2 gap-2.5 max-h-[25vh] overflow-y-auto no-scrollbar">
              {wallpapers.map((wp) => {
                const isActive = activeWallpaper === wp.url;
                return (
                  <div
                    key={wp.id}
                    onClick={() => setActiveWallpaper(wp.url)}
                    className={`relative h-18 rounded-xl overflow-hidden cursor-pointer border-2 transition-all group ${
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
                      <span className="text-[10px] text-white font-semibold leading-tight">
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
            <button className="text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer">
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
            <button className="text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer">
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
