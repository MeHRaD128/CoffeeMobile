/**
 * LiquidGlassDock — منوی کناری با استایل Liquid Glass
 *
 * از LiquidGlass به عنوان wrapper پایه استفاده می‌کنه.
 *
 * Props:
 *  items         — آرایه‌ای از { icon: LucideIcon, title: string }
 *  activeView    — عنوان آیتم فعال
 *  setActiveView — تابع تغییر آیتم فعال
 *  profileImage  — URL تصویر پروفایل (اختیاری)
 *  onProfileClick — کلیک روی پروفایل (اختیاری)
 *  className     — کلاس اضافه (اختیاری)
 */

import { useEffect } from "react";
import { LiquidGlass } from "@/lib/LiquidGlass";

const dockStyles = `
  .lgd-dock {
    width: 72px;
    height: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    gap: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.55);
    border-left: 1px solid rgba(255, 255, 255, 0.35);
    border-right: 1px solid rgba(255, 255, 255, 0.08);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }

  .lgd-items {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .lgd-btn {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    color: rgba(255, 255, 255, 0.50);
    transition: all 250ms cubic-bezier(0.5, 0, 0, 1);
    box-shadow: none;
  }

  .lgd-btn:hover {
    transform: scale(1.1);
    color: rgba(255, 255, 255, 0.80);
    background: rgba(255, 255, 255, 0.10);
  }

  .lgd-btn.active {
    color: rgba(255, 255, 255, 0.95);
    background: rgba(255, 255, 255, 0.18);
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.20),
      inset 1px 1.5px 0px rgba(255, 255, 255, 0.60),
      0px 2px 6px rgba(0, 0, 0, 0.20);
  }

  .lgd-btn.active:hover {
    transform: scale(1.05);
  }

  .lgd-avatar {
    width: 46px;
    height: 46px;
    border-radius: 16px;
    overflow: hidden;
    cursor: pointer;
    margin-top: 8px;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.15),
      0px 2px 8px rgba(0, 0, 0, 0.30);
    transition: transform 200ms cubic-bezier(0.5, 0, 0, 1);
  }

  .lgd-avatar:hover {
    transform: scale(1.06);
  }

  .lgd-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .lgd-avatar-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.15);
    color: rgba(255, 255, 255, 0.70);
    font-size: 18px;
    font-weight: 500;
  }
`;

export function LiquidGlassDock({
  items = [],
  activeView,
  setActiveView,
  profileImage,
  onProfileClick,
  className = "",
}) {
  useEffect(() => {
    if (document.querySelector("style[data-lgd]")) return;
    const tag = document.createElement("style");
    tag.setAttribute("data-lgd", "");
    tag.textContent = dockStyles;
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);

  return (
    <LiquidGlass
      intensity="strong"
      radius="56px"
      className={`lgd-dock ${className}`}
    >
      {/* آیکون‌های ناوبری */}
      <div className="lgd-items">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.title;
          return (
            <button
              key={item.title}
              title={item.title}
              onClick={() => setActiveView(item.title)}
              className={`lgd-btn ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={24} strokeWidth={1.8} />
            </button>
          );
        })}
      </div>

      {/* تصویر پروفایل */}
      <div
        className="lgd-avatar"
        role={onProfileClick ? "button" : undefined}
        tabIndex={onProfileClick ? 0 : undefined}
        onClick={onProfileClick}
        onKeyDown={(e) => e.key === "Enter" && onProfileClick?.()}
        aria-label="Profile"
      >
        {profileImage ? (
          <img src={profileImage} alt="Profile" />
        ) : (
          <div className="lgd-avatar-placeholder">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </div>
        )}
      </div>
    </LiquidGlass>
  );
}

export default LiquidGlassDock;
