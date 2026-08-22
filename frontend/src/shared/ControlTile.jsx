import React from "react";

export default function ControlTile({ title, detail, icon }) {
  return (
    <div className="relative flex flex-col justify-center p-5 rounded-[26px] bg-white/10 border border-white/10 backdrop-blur-md overflow-hidden">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-white/12 border border-white/10 flex items-center justify-center text-white/80">
          {icon === "moon" ? "☾" : icon === "lightbulb" ? "💡" : "•"}
        </div>
        <div className="text-white">
          <div className="text-[16px] font-semibold leading-tight">{title}</div>
          <div className="text-[13px] text-white/70">{detail}</div>
        </div>
      </div>
    </div>
  );
}