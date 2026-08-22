import React, { useState } from "react";
import {
  Search,
  ShieldCheck,
  Zap,
  Layers,
  Cpu,
  Camera,
  Battery,
} from "lucide-react";
import { LiquidGlass } from "./LiquidGlass";

export const CommerceView = ({
  glassStyle,
  onSelectProductForInstallment,
  setActiveView,
}) => {
  const products = [
    {
      id: 1,
      name: "iPhone 16 Pro Max 256GB",
      brand: "Apple",
      price: 94500000,
      specs: {
        cpu: "Apple A18 Pro (3nm)",
        camera: "48MP Main + 48MP Wide + 12MP Telephoto 5x",
        battery: "4676 mAh with 30W Fast Charging",
        display: "6.9 inches LTPO Super Retina XDR OLED, 120Hz",
      },
      image:
        "https://images.unsplash.com/photo-1727376378415-467977eb7e39?q=80&w=600&auto=format&fit=crop",
      stock: 8,
    },
    {
      id: 2,
      name: "Samsung Galaxy S24 Ultra 512GB",
      brand: "Samsung",
      price: 78900000,
      specs: {
        cpu: "Snapdragon 8 Gen 3 for Galaxy",
        camera: "200MP Main + 50MP Tele + 12MP Ultra + 10MP Tele",
        battery: "5000 mAh with 45W Fast Charging",
        display: "6.8 inches Dynamic AMOLED 2X, 120Hz, HDR10+",
      },
      image:
        "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop",
      stock: 12,
    },
    {
      id: 3,
      name: "Xiaomi 14 Ultra 512GB",
      brand: "Xiaomi",
      price: 64900000,
      specs: {
        cpu: "Snapdragon 8 Gen 3 (4nm)",
        camera: "Leica Quad 50MP + 50MP + 50MP + 50MP",
        battery: "5000 mAh with 90W HyperCharge",
        display: "6.73 inches LTPO AMOLED, 68B colors, 120Hz",
      },
      image:
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop",
      stock: 5,
    },
    {
      id: 4,
      name: "iPhone 15 Pro 128GB",
      brand: "Apple",
      price: 68500000,
      specs: {
        cpu: "Apple A17 Pro (3nm)",
        camera: "48MP Main + 12MP Ultra-wide + 12MP Tele 3x",
        battery: "3274 mAh with 20W Charging",
        display: "6.1 inches LTPO Super Retina XDR OLED, 120Hz",
      },
      image:
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop",
      stock: 4,
    },
    {
      id: 5,
      name: "Samsung Galaxy S24 Plus 256GB",
      brand: "Samsung",
      price: 53200000,
      specs: {
        cpu: "Exynos 2400 / Snapdragon 8 Gen 3",
        camera: "50MP Main + 10MP Telephoto + 12MP Ultra-wide",
        battery: "4900 mAh with 45W Charging",
        display: "6.7 inches Dynamic AMOLED 2X, 120Hz",
      },
      image:
        "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=600&auto=format&fit=crop",
      stock: 15,
    },
    {
      id: 6,
      name: "Xiaomi Redmi Note 13 Pro+ 512GB",
      brand: "Xiaomi",
      price: 24500000,
      specs: {
        cpu: "MediaTek Dimensity 7200 Ultra",
        camera: "200MP Main + 8MP Ultra-wide + 2MP Macro",
        battery: "5000 mAh with 120W HyperCharge",
        display: "6.67 inches AMOLED, 68B colors, 120Hz, Dolby Vision",
      },
      image:
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?q=80&w=600&auto=format&fit=crop",
      stock: 22,
    },
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");

  const isLight =
    glassStyle.theme === "light" ||
    glassStyle.theme === "white_light" ||
    glassStyle.theme === "ice";

  const textPrimary = isLight ? "text-slate-900" : "text-white";
  const textSecondary = isLight ? "text-slate-600" : "text-white/70";
  const textTertiary = isLight ? "text-slate-500" : "text-white/50";
  const borderClass = isLight ? "border-slate-900/10" : "border-white/10";
  const bgBadge = isLight ? "bg-slate-950/5" : "bg-white/5";

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === "All" || p.brand === selectedBrand;
    return matchesSearch && matchesBrand;
  });

  const handleStartInstallment = (product) => {
    onSelectProductForInstallment(product);
    setActiveView("erp");
  };

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className={`text-xl sm:text-2xl font-bold ${textPrimary}`}>
            کاتالوگ هوشمند کالا و گوشی‌های همراه
          </h2>
          <p className={`text-xs ${textTertiary}`}>
            محصولات موجود در انبار شعبه را فیلتر کرده و طرح خرید اقساطی آن را در
            کسری از ثانیه آغاز کنید
          </p>
        </div>
        <span className="bg-indigo-500/10 text-[#0D6FFF] border border-indigo-500/20 text-xs px-3 py-1 rounded-xl self-start sm:self-auto font-bold">
          کل کالاها: ۶ مدل پرفروش
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-8 relative flex items-center">
          <input
            type="text"
            placeholder="جستجو در نام دستگاه، مشخصات یا برند موبایل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full bg-black/5 border ${borderClass} rounded-2xl py-3.5 pr-11 pl-4 text-sm ${textPrimary} placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-indigo-500/20 transition-all text-right`}
          />
          <Search
            size={18}
            className="absolute right-4 text-slate-400 pointer-events-none"
          />
        </div>

        <div className="md:col-span-4 flex gap-2 overflow-x-auto no-scrollbar">
          {["All", "Apple", "Samsung", "Xiaomi"].map((brand) => (
            <button
              key={brand}
              onClick={() => setSelectedBrand(brand)}
              className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedBrand === brand
                  ? "bg-[#0D6FFF] hover:bg-blue-600 text-white shadow-md"
                  : `${bgBadge} border ${borderClass} hover:bg-indigo-500/15 ${textSecondary}`
              }`}
            >
              {brand === "All" ? "همه برندها" : brand}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => {
          const estimatedMonthly = Math.round((product.price / 12) * 1.15);
          return (
            <LiquidGlass
              key={product.id}
              glassStyle={glassStyle}
              className={`flex flex-col h-full hover:scale-[1.01] transition-transform overflow-hidden group border bg-[#F7F7F7]! shadow-none ${borderClass}`}
            >
              <div className="h-48 w-full overflow-hidden relative bg-slate-950/50">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <span className="absolute top-3 right-3 bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white font-english">
                  {product.brand}
                </span>

                <span
                  className={`absolute bottom-3 left-3 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-semibold border ${
                    product.stock > 5
                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-500 border-rose-500/20 animate-pulse"
                  }`}
                >
                  {product.stock > 5
                    ? `موجودی: ${product.stock} عدد`
                    : `موجودی محدود: فقط ${product.stock} عدد`}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3
                    className={`text-base font-bold ${textPrimary} font-english leading-tight group-hover:text-[#0D6FFF] transition-colors`}
                  >
                    {product.name}
                  </h3>

                  <div
                    className={`space-y-1.5 pt-2 border-t ${borderClass} text-[11px] ${textSecondary}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Cpu size={12} className="text-indigo-500 shrink-0" />
                      <span className="truncate font-english">
                        {product.specs.cpu}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Camera size={12} className="text-indigo-500 shrink-0" />
                      <span className="truncate font-english">
                        {product.specs.camera}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Battery size={12} className="text-indigo-500 shrink-0" />
                      <span className="truncate font-english">
                        {product.specs.battery}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`pt-4 border-t ${borderClass} space-y-3`}>
                  <div className="flex justify-between items-baseline">
                    <span className={`text-[10px] ${textTertiary}`}>
                      قیمت نقدی بازار:
                    </span>
                    <div className="text-left">
                      <span
                        className={`text-base font-bold font-english ${textPrimary}`}
                      >
                        {product.price.toLocaleString()}
                      </span>
                      <span className={`text-[10px] ${textTertiary} mr-1`}>
                        تومان
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-baseline bg-indigo-500/10 border border-[#0088FF] px-2 py-2 rounded-full">
                    <span className="text-[10px] text-[#2962D9] font-semibold">
                      اقساط ۱۲ ماهه تقریبی:
                    </span>
                    <div className="text-left">
                      <span className="text-xs font-bold font-english text-[#2962D9]">
                        {estimatedMonthly.toLocaleString()}
                      </span>
                      <span className="text-[9px] text-[#2962D9] mr-1 font-semibold">
                        تومان/ماه
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleStartInstallment(product)}
                    className="w-full bg-[#0D6FFF] hover:bg-blue-600 text-white font-bold text-xs py-5 rounded-full transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer shadow-md shadow-indigo-600/15"
                  >
                    <Layers size={13} />
                    شروع خرید اقساطی این دستگاه
                  </button>
                </div>
              </div>
            </LiquidGlass>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-center text-xs text-white/45">
        <div
          className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex flex-col items-center gap-2`}
        >
          <ShieldCheck size={20} className="text-[#0D6FFF]" />
          <span className={textSecondary}>
            تضمین اصالت و گارانتی معتبر ۱۸ ماهه شرکتی
          </span>
        </div>
        <div
          className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex flex-col items-center gap-2`}
        >
          <Zap size={20} className="text-[#0D6FFF]" />
          <span className={textSecondary}>
            تحویل آنی کالا بلافاصله پس از تکمیل احراز هویت
          </span>
        </div>
        <div
          className={`p-4 rounded-2xl ${bgBadge} border ${borderClass} flex flex-col items-center gap-2`}
        >
          <Layers size={20} className="text-[#0D6FFF]" />
          <span className={textSecondary}>
            تنوع گسترده طرح‌ها و کارمزدهای منعطف ماهیانه
          </span>
        </div>
      </div>
    </div>
  );
};
export default CommerceView;
