"use client";
import React, { useState, useEffect, useRef } from "react";
import { LiquidGlass } from "quidlass";

const MenuiPad = ({ isOpen, onClose }) => {
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const panelRef = useRef(null);
  const startX = useRef(0);

  const widgets = [
    {
      id: "weather",
      type: "weather",
      title: "Cupertino",
      temp: "19°",
      condition: "Partly Cloudy",
      highLow: "H:22° L:14°",
    },
    {
      id: "calendar",
      type: "calendar",
      title: "Calendar",
      day: "22",
      weekday: "Friday",
      event: "Design Review at 3pm",
    },
    {
      id: "notes",
      type: "notes",
      title: "Notes",
      preview: "بیلد اپلیکیشن جدید فرداست...",
    },
    { id: "events", type: "events", title: "Today", text: "No Events Today" },
    {
      id: "reminder",
      type: "reminder",
      title: "Reminders",
      task: "Review UI designs",
    },
    {
      id: "fitness",
      type: "fitness",
      title: "Fitness",
      steps: "8,432 steps",
      activity: "Move ring 62%",
    },
  ];

  const closeMenu = () => {
    onClose?.();
    setDragOffset(0);
  };

  // درگ برای بستن (کشیدن به راست)
  const handleDragStart = (e) => {
    if (!isOpen) return;
    setIsDragging(true);
    startX.current = e.clientX;
    document.body.style.overflow = "hidden";
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    const delta = e.clientX - startX.current;
    if (delta > 0) {
      setDragOffset(Math.min(delta, panelRef.current?.offsetWidth || 300));
    }
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    document.body.style.overflow = "";
    const threshold = (panelRef.current?.offsetWidth || 300) * 0.3;
    if (dragOffset > threshold) closeMenu();
    else setDragOffset(0);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleDragMove);
      window.addEventListener("mouseup", handleDragEnd);
      window.addEventListener("touchmove", handleDragMove);
      window.addEventListener("touchend", handleDragEnd);
    } else {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
      window.removeEventListener("touchmove", handleDragMove);
      window.removeEventListener("touchend", handleDragEnd);
    }
    return () => {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
      window.removeEventListener("touchmove", handleDragMove);
      window.removeEventListener("touchend", handleDragEnd);
    };
  }, [isDragging, dragOffset]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && isOpen) closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const renderWidgetContent = (widget) => {
    switch (widget.type) {
      case "weather":
        return (
          <div className="flex flex-col items-start justify-between h-full text-white p-4">
            <div className="text-sm font-semibold opacity-90">
              {widget.title}
            </div>
            <div className="text-5xl font-bold mt-1">{widget.temp}</div>
            <div className="text-xs opacity-80 mt-1">{widget.condition}</div>
            <div className="text-xs opacity-60">{widget.highLow}</div>
          </div>
        );
      case "calendar":
        return (
          <div className="flex flex-col items-start justify-between h-full text-white p-4">
            <div className="text-sm font-semibold opacity-90">
              {widget.title}
            </div>
            <div className="text-4xl font-bold mt-1">{widget.day}</div>
            <div className="text-xs opacity-80 mt-1">{widget.weekday}</div>
            <div className="text-xs opacity-60 line-clamp-2">
              {widget.event}
            </div>
          </div>
        );
      case "notes":
        return (
          <div className="flex flex-col items-start justify-between h-full text-white p-4">
            <div className="text-sm font-semibold opacity-90">
              {widget.title}
            </div>
            <div className="text-xs opacity-80 mt-2 line-clamp-3">
              {widget.preview}
            </div>
          </div>
        );
      case "events":
        return (
          <div className="flex flex-col items-start justify-between h-full text-white p-4">
            <div className="text-sm font-semibold opacity-90">
              {widget.title}
            </div>
            <div className="text-xs opacity-80 mt-2">{widget.text}</div>
          </div>
        );
      case "reminder":
        return (
          <div className="flex flex-col items-start justify-between h-full text-white p-4">
            <div className="text-sm font-semibold opacity-90">
              {widget.title}
            </div>
            <div className="text-xs opacity-80 mt-2">{widget.task}</div>
          </div>
        );
      case "fitness":
        return (
          <div className="flex flex-col items-start justify-between h-full text-white p-4">
            <div className="text-sm font-semibold opacity-90">
              {widget.title}
            </div>
            <div className="text-xs opacity-80 mt-1">{widget.steps}</div>
            <div className="text-xs opacity-60">{widget.activity}</div>
          </div>
        );
      default:
        return <div className="text-white p-4">Widget</div>;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* بک‌دراپ تیره */}
      <div
        className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300"
        onClick={closeMenu}
      />

      {/* منوی کشویی – با روش مرکزیت مقاوم در برابر زوم */}
      <div
        ref={panelRef}
        className="fixed right-0 z-50 w-[90vw] sm:w-96 md:w-md lg:w-lg max-h-[90vh] overflow-y-auto"
        style={{
          top: 0,
          bottom: 0,
          margin: "auto 0",
          transform: isOpen
            ? `translateX(calc(-${dragOffset}px))`
            : `translateX(100%)`,
          transition: isDragging ? "none" : "transform 0.3s ease-out",
          right: "45px",
        }}
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
      >
        {/* محتوای اصلی منو */}
        <div className="rounded-3xl bg-transparent">
          <div className="flex justify-center pt-4 pb-2">
            <div className="w-12 h-1.5 bg-white/50 rounded-full" />
          </div>
          {/* <div className="flex justify-end px-4 pt-1">
            <button
              onClick={closeMenu}
              className="w-8 h-8 rounded-full bg-black/30 text-white text-xl leading-5 hover:bg-black/50 transition"
            >
              ✕
            </button>
          </div> */}
          <div className="p-5 pt-2">
            <div className="grid grid-cols-2 gap-4 auto-rows-min">
              {widgets.map((widget) => (
                <LiquidGlass
                  key={widget.id}
                  borderRadius={40}
                  blur={4}
                  tintColor="rgba(0, 0, 0, 0.4)"
                  contrast={1.2}
                  brightness={1.05}
                  saturation={1.3}
                  shadowIntensity={0.4}
                  swirlIntensity={28}
                  swirlScale={80}
                  edgeThicknessPx={24}
                  shiningBorder={true}
                  shiningIntensity={0.5}
                  className="aspect-square w-full"
                >
                  {renderWidgetContent(widget)}
                </LiquidGlass>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MenuiPad;
