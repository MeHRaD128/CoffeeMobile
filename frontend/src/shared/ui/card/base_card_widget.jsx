// BaseCardWidget.jsx
import React from "react";

// BaseCardWidget.jsx
const sizeMap = {
  default: "w-full h-auto min-h-[200px]",
  large: "w-full h-auto min-h-[280px]",
  medium: "w-full sm:w-80 md:w-96 h-auto min-h-[220px]", // عرض واکنش‌گرا
  small: "w-full h-auto min-h-[150px]",
  searchComp: "w-full min-h-[180px] h-auto",
  leftComp: "w-full h-auto min-h-[176px]",
  rightComp: "w-full h-auto min-h-[176px]",
  qlinksBox: "w-full h-auto",
};

export default function BaseCardWidget({
  children,
  size = "default",
  className = "",
}) {
  const sizeClass = sizeMap[size] || sizeMap.default;

  return (
    <div className={`relative ${sizeClass} ${className}`}>
      <div className="liquid-glass-card w-full h-full rounded-2xl md:rounded-3xl overflow-auto p-4">
        <div className="flex flex-col items-center justify-center w-full h-full text-white font-vazirmatn text-center">
          {children || "✨ Liquid Glass ✨"}
        </div>
      </div>
      {/* SVG distortion filter (یک بار در کل برنامه کافیست) */}
    </div>
  );
}
