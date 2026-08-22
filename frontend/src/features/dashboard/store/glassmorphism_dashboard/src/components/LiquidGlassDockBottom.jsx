import React from "react";
import { motion } from "framer-motion";

export const LiquidGlassDockBottom = ({
  items,
  activeView,
  setActiveView,
  glassStyle,
}) => {
  return (
    <div
      style={{
        backdropFilter: `blur(${glassStyle.blur}px) saturate(180%)`,
        WebkitBackdropFilter: `blur(${glassStyle.blur}px) saturate(180%)`,
        border: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow:
          "0 10px 40px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.15)",
      }}
      className="flex items-center justify-around w-[94vw] max-w-125 h-16 px-4 rounded-full bg-black/45 text-white border border-white/15 shadow-2xl relative"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;

        return (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className="relative flex flex-col items-center justify-center flex-1 h-full py-1 group"
          >
            {isActive && (
              <motion.div
                layoutId="activeBottomDockIndicator"
                className="absolute inset-0 bg-white/10 rounded-2xl"
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
              />
            )}

            <Icon
              size={20}
              className={`transition-transform duration-200 ${
                isActive
                  ? "text-indigo-300 scale-110"
                  : "text-white/60 group-active:scale-90"
              }`}
            />
            <span
              className={`text-[10px] mt-1 transition-colors duration-200 truncate max-w-16.25 ${
                isActive ? "text-white font-medium" : "text-white/50"
              }`}
            >
              {item.title}
            </span>
          </button>
        );
      })}
    </div>
  );
};
export default LiquidGlassDockBottom;
