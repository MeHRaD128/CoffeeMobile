/**
 * LiquidGlass — کامپوننت پایه
 *
 * یه wrapper ساده که استایل liquid glass رو اعمال می‌کنه.
 * هر چیزی رو می‌تونی داخلش بذاری.
 *
 * Props:
 *  children      — محتوای داخلی
 *  className     — کلاس اضافه
 *  style         — استایل اضافه
 *  as            — تگ HTML (پیشفرض: div)
 *  intensity     — شدت افکت: "light" | "medium" (default) | "strong"
 *  radius        — border-radius (پیشفرض: "99em" برای کپسول)
 */

import { useEffect } from "react";

const glassStyles = `
  .lg-root {
    position: relative;
    box-sizing: border-box;
    backdrop-filter: blur(12px) saturate(150%);
    -webkit-backdrop-filter: blur(12px) saturate(150%);
    transition:
      background-color 400ms cubic-bezier(1, 0.0, 0.4, 1),
      box-shadow 400ms cubic-bezier(1, 0.0, 0.4, 1);
  }

  /* ── شدت‌های مختلف افکت ── */
  .lg-light {
    background: rgba(187, 187, 188, 0.08);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.08),
      inset 1.5px 2px 0px -2px rgba(255, 255, 255, 0.70),
      inset -1.5px -1.5px 0px -2px rgba(255, 255, 255, 0.60),
      0px 1px 4px 0px rgba(0, 0, 0, 0.08),
      0px 4px 12px 0px rgba(0, 0, 0, 0.06);
  }

  .lg-medium {
    background: rgba(187, 187, 188, 0.12);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.10),
      inset 1.8px 3px 0px -2px rgba(255, 255, 255, 0.90),
      inset -2px -2px 0px -2px rgba(255, 255, 255, 0.80),
      inset -3px -8px 1px -6px rgba(255, 255, 255, 0.60),
      inset -0.3px -1px 4px 0px rgba(0, 0, 0, 0.12),
      inset -1.5px 2.5px 0px -2px rgba(0, 0, 0, 0.20),
      inset 0px 3px 4px -2px rgba(0, 0, 0, 0.20),
      inset 2px -6.5px 1px -4px rgba(0, 0, 0, 0.10),
      0px 1px 5px 0px rgba(0, 0, 0, 0.10),
      0px 6px 16px 0px rgba(0, 0, 0, 0.08);
  }

  .lg-strong {
    background: rgba(187, 187, 188, 0.18);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.14),
      inset 2px 3.5px 0px -2px rgba(255, 255, 255, 1.00),
      inset -2.5px -2.5px 0px -2px rgba(255, 255, 255, 0.90),
      inset -3px -9px 1px -6px rgba(255, 255, 255, 0.70),
      inset -0.5px -1px 5px 0px rgba(0, 0, 0, 0.15),
      inset 0px 4px 5px -2px rgba(0, 0, 0, 0.25),
      0px 2px 8px 0px rgba(0, 0, 0, 0.14),
      0px 8px 24px 0px rgba(0, 0, 0, 0.12);
  }
`;

export function LiquidGlass({
  children,
  className = "",
  style = {},
  as: Tag = "div",
  intensity = "medium",
  radius = "16px",
}) {
  useEffect(() => {
    if (document.querySelector("style[data-liquid-glass]")) return;
    const tag = document.createElement("style");
    tag.setAttribute("data-liquid-glass", "");
    tag.textContent = glassStyles;
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);

  return (
    <Tag
      className={`lg-root lg-${intensity} ${className}`}
      style={{ borderRadius: radius, ...style }}
    >
      {children}
    </Tag>
  );
}

export default LiquidGlass;
