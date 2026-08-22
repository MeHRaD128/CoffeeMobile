import { useState } from "react";

export default function QlinksCardWidget() {
  const handleOpenQLinks = (link) => {
    window.open(link, "_blank");
  };

  // دیتای لینک‌ها (برای جلوگیری از تکرار)
  const links = [
    { id: 1, name: "لینک آزمایشی", link: "https://soft98.ir/" },
    { id: 2, name: "لینک آزمایشی", link: "https://maryamsoft.ir/" },
    { id: 3, name: "لینک آزمایشی", link: "https://google.com/" },
    { id: 4, name: "لینک آزمایشی", link: "https://amazon.ir/" },
    { id: 5, name: "لینک آزمایشی", link: "https://ali.ir/" },
    { id: 6, name: "لینک آزمایشی", link: "https://ahurashop.ir/" },
    { id: 7, name: "لینک آزمایشی", link: "https://amirshop.ir/" },
    { id: 8, name: "لینک آزمایشی", link: "https://digikala.ir/" },
    { id: 9, name: "لینک آزمایشی", link: "https://torob.ir/" },
    { id: 10, name: "لینک آزمایشی", link: "https://basallam.ir/" },
  ];

  return (
    <div className="w-full">
      {/* کارت اصلی با استایل شیشه‌ای - جایگزین BaseCardWidget */}
      <div className="w-full bg-white/5 backdrop-blur-md backdrop-saturate-150 border border-white/10 rounded-2xl p-3 shadow-md transition-all duration-300 hover:shadow-lg">
        {/* عنوان */}
        <div dir="rtl" className="flex flex-col items-center mb-3">
          <h1 className="text-white text-lg font-semibold drop-shadow-md">
            دسترسی به لینک های سریع
          </h1>
          <div className="w-12 h-px bg-white/20 mt-1"></div>
        </div>

        {/* گرید لینک‌ها - ریسپانسیو کامل */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {links.map((link) => (
            <QuickLinksItem
              key={link.id}
              name={link.name}
              link={link.link}
              onClick={handleOpenQLinks}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// کامپوننت آیتم لینک (با Tailwind)
const QuickLinksItem = ({ name, link, onClick }) => {
  return (
    <div className="transition-transform duration-200 hover:scale-[1.02]">
      <button
        onClick={() => onClick(link)}
        className="relative w-full flex flex-col items-center justify-center px-2 py-2 transition-all duration-300 border border-gray-500/50 rounded-2xl shadow-sm bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white group"
      >
        {/* آیکون کوچک تنظیمات در هاور (همان چرخ‌دنده) */}
        <div className="absolute top-1 right-1 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-white/20 z-10">
          <svg
            stroke="currentColor"
            fill="currentColor"
            strokeWidth="0"
            viewBox="0 0 1024 1024"
            height="12"
            width="12"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M899.4 638.2h-27.198c-2.2-.6-4.2-1.6-6.4-2-57.2-8.8-102.4-56.4-106.2-112.199-4.401-62.4 31.199-115.2 89.199-132.4 7.6-2.2 15.6-3.8 23.399-5.8h27.2c1.8.6 3.4 1.6 5.4 1.8 52.8 8.6 93 46.6 104.4 98.6.8 4 2 8 3 12v27.2c-.6 1.8-1.6 3.6-1.8 5.4-8.4 52-45.4 91.599-96.801 103.6-5 1.2-9.6 2.6-14.2 3.8zM130.603 385.8l27.202.001c2.2.6 4.2 1.6 6.4 1.8 57.6 9 102.6 56.8 106.2 113.2 4 62.2-32 114.8-90.2 131.8-7.401 2.2-15 3.8-22.401 5.6h-27.2c-1.8-.6-3.4-1.6-5.2-2-52-9.6-86-39.8-102.2-90.2-2.2-6.6-3.4-13.6-5.2-20.4v-27.2c.6-1.8 1.6-3.6 1.8-5.4 8.6-52.2 45.4-91.6 96.8-103.6 4.8-1.201 9.4-2.401 13.999-3.601zm370.801.001h27.2c2.2.6 4.2 1.6 6.4 2 57.4 9 103.6 58.6 106 114.6 2.8 63-35.2 116.4-93.8 131.4-6.2 1.6-12.4 3-18.6 4.4h-27.2c-2.2-.6-4.2-1.6-6.4-2-57.4-8.8-103.601-58.6-106.2-114.6-3-63 35.2-116.4 93.8-131.4 6.4-1.6 12.6-3 18.8-4.4z"></path>
          </svg>
        </div>

        {/* لوگو پیش‌فرض (گوگل) */}
        <div className="flex items-center justify-center flex-1">
          <svg
            strokeWidth="currentColor"
            fill="currentColor"
            stroke="0"
            version="1.1"
            viewBox="0 0 48 48"
            height="32"
            width="32"
            className="opacity-90"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill="#FFC107"
              d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24 c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
            />
            <path
              fill="#FF3D00"
              d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657 C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
            />
            <path
              fill="#4CAF50"
              d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36 c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
            />
            <path
              fill="#1976D2"
              d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571 c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
            />
          </svg>
        </div>

        {/* نام لینک */}
        <div className="mt-1 text-center w-full px-1 truncate" dir="auto">
          <span className="text-[0.7rem] sm:text-xs font-medium transition-colors duration-300 opacity-85 group-hover:opacity-100">
            {name}
          </span>
        </div>

        {/* افکت گرادیانت روی هاور */}
        <div className="absolute inset-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100 bg-linear-to-t from-black/5 to-transparent rounded-2xl pointer-events-none"></div>
      </button>
    </div>
  );
};
