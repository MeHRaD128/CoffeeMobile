import React from "react";

function baseStyles(variant) {
  switch (variant) {
    case "square":
      return "w-[72px] h-[72px] rounded-[22px]";
    case "capsule":
      return "w-full h-[58px] rounded-[18px]";
    case "circle":
    default:
      return "w-[72px] h-[72px] rounded-full";
  }
}

function iconGlyph(label) {
  // فعلاً جایگزین آیکن‌ها؛ بعداً می‌تونیم دقیقاً SVGهای iPadOS رو بسازیم.
  // برای UI کامل، بهتره SVG یا آیکون‌ پک ثابت استفاده کنیم.
  const map = {
    air: "✈︎",
    wifi: "⌁",
    fan: "≋",
    phone: "☎",
    sun: "☼",
    speaker: "🔊",
    lock: "⌂",
    display: "⧉",
    air2: "⟲",
    print: "▦",
  };
  return map[label] ?? "•";
}

export default function IconButton({ label, variant = "circle", active }) {
  const isCapsule = variant === "capsule";
  const bg = active
    ? "bg-white/35 text-white"
    : "bg-white/12 text-white/80 border border-white/10";

  return (
    <button
      className={[
        "relative flex items-center justify-center select-none",
        baseStyles(variant),
        bg,
        "backdrop-blur-md",
      ].join(" ")}
      aria-label={label}
    >
      <span className="text-[22px]">{iconGlyph(label)}</span>

      {/* اگر capsule باشد، افکت شبیه اسکرین‌شات */}
      {isCapsule && active ? (
        <span className="absolute left-4 top-1/2 -translate-y-1/2 w-[34px] h-[34px] rounded-[12px] bg-white/20" />
      ) : null}
    </button>
  );
}