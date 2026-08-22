import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
    flex: 1;
    justify-content: center;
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
    position: relative;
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

  .lgd-tooltip {
    position: absolute;
    right: calc(100% + 12px);
    top: 50%;
    transform: translateY(-50%);
    background: rgba(0, 0, 0, 0.85);
    color: white;
    font-size: 12px;
    padding: 6px 12px;
    border-radius: 8px;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity 200ms ease, transform 200ms ease;
    transform: translateY(-50%) translateX(4px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5);
    z-index: 50;
  }

  .lgd-btn-wrapper:hover .lgd-tooltip {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }

  .lgd-logo {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(to top right, #f43f5e, #7c3aed, #6366f1);
    padding: 2px;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    transition: transform 200ms ease;
    margin-bottom: 4px;
  }

  .lgd-logo:hover {
    transform: scale(1.05);
  }

  .lgd-logo-inner {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.9);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 14px;
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
    background-image: linear-gradient(to right, #fb7185, #a5b4fc);
  }
`;

export const LiquidGlassDock = ({
  items = [],
  activeView,
  setActiveView,
  profileImage,
  onProfileClick,
  className = "",
}) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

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
      {/* لوگوی بالایی */}
      {/* <div className="relative group flex items-center justify-center">
        <div className="lgd-logo">
          <div className="lgd-logo-inner">CC</div>
        </div>
        <div className="lgd-tooltip">
          کافه قسطی
        </div>
      </div> */}

      {/* آیتم‌های ناوبری */}
      <div className="lgd-items">
        {items.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <div
              key={item.id}
              className="lgd-btn-wrapper relative flex items-center justify-center"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <button
                onClick={() => setActiveView(item.id)}
                className={`lgd-btn ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeDockIndicator"
                    className="absolute right-0 w-1 h-6 bg-white rounded-l-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon size={22} strokeWidth={1.8} />
              </button>

              <div className="lgd-tooltip">{item.title}</div>
            </div>
          );
        })}
      </div>

      {/* پروفایل */}
      {/* <div
        className="lgd-avatar relative group"
        role={onProfileClick ? "button" : undefined}
        tabIndex={onProfileClick ? 0 : undefined}
        onClick={() => {
          if (onProfileClick) onProfileClick();
          if (setActiveView) setActiveView("profile");
        }}
        onKeyDown={(e) => e.key === "Enter" && onProfileClick?.()}
        aria-label="Profile"
      >
        {profileImage ? (
          <img src={profileImage} alt="Profile" />
        ) : (
          <div className="lgd-avatar-placeholder">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </div>
        )}
        <div className="lgd-tooltip">حساب کاربری مهراد</div>
      </div> */}
    </LiquidGlass>
  );
};

export default LiquidGlassDock;
