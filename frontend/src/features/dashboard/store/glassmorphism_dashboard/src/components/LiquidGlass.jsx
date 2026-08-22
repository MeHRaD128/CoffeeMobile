import React from "react";

export const LiquidGlass = ({
  children,
  className = "",
  glassStyle,
  onClick,
}) => {
  const shadowIntensity = Math.min(glassStyle.depth * 1.5, 80);

  const inlineGlassStyle = {
    boxShadow: `0 ${glassStyle.depth}px ${shadowIntensity}px rgba(0, 0, 0, ${
      glassStyle.theme === "light" ? "0.15" : "0.45"
    }), inset 0 1px ${glassStyle.reflectivity}px rgba(255, 255, 255, ${
      glassStyle.theme === "light" ? "0.4" : "0.15"
    })`,
    backdropFilter: `blur(${glassStyle.blur}px) saturate(180%)`,
    WebkitBackdropFilter: `blur(${glassStyle.blur}px) saturate(180%)`,
    borderWidth: `${glassStyle.thickness / 50}px`,
    borderColor:
      glassStyle.theme === "light"
        ? `rgba(255, 255, 255, ${0.2 + glassStyle.reflectivity * 0.2})`
        : `rgba(255, 255, 255, ${0.05 + glassStyle.reflectivity * 0.1})`,
  };

  let bgClass = "bg-black/55";
  if (glassStyle.theme === "light") {
    bgClass = "bg-white/45 text-slate-900";
  } else if (glassStyle.theme === "dark") {
    bgClass = "bg-black/70 text-white";
  } else if (glassStyle.theme === "tinted") {
    bgClass = "bg-indigo-950/45 text-white";
  } else if (glassStyle.theme === "white_light") {
    bgClass = "bg-white/85 text-slate-950 shadow-white/5";
  } else if (glassStyle.theme === "ice") {
    bgClass = "bg-sky-100/75 text-sky-950 shadow-sky-500/10";
  } else if (glassStyle.theme === "dark_glass") {
    bgClass = "bg-slate-950/85 text-white shadow-black/80";
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onClick={onClick}
      style={{
        ...inlineGlassStyle,
        backgroundColor: glassStyle.tint || undefined,
      }}
      className={`relative overflow-hidden rounded-3xl transition-all duration-300 ${bgClass} ${className} ${
        onClick ? "cursor-pointer active:scale-[0.99]" : ""
      }`}
    >
      <div
        className="absolute inset-0 pointer-events-none mix-blend-overlay bg-repeat"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          opacity: glassStyle.roughness * 0.08,
        }}
      />

      <div className="absolute inset-0 bg-linear-to-br from-white/ via-transparent to-black/1 pointer-events-none" />
      <div className="relative z-10 w-full h-full flex flex-col min-h-0">
        {children}
      </div>
    </div>
  );
};
