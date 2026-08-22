import BaseCardWidget from "@/shared/ui/card/base_card_widget";
import {
  FaCalendar,
  FaCalendarDay,
  FaCalendarWeek,
  FaRegCalendarDays,
} from "react-icons/fa6";
import jalaliMoment from "jalali-moment";
import React, { useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { TfiBackRight } from "react-icons/tfi";
import PersianRibbon from "@/shared/ui/common/persian_ribbon";
import MaintenanceBanner from "@/shared/ui/common/maintenance_banner";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

export default function CalendarCardWidget({
  onDateSelect,
  selectedDate,
  className = "",
}) {
  const [currentDate, setCurrentDate] = useState(
    selectedDate ? selectedDate.locale("fa") : jalaliMoment().locale("fa")
  );

  const firstDayOfMonth = currentDate.clone().startOf("jMonth").day();
  const daysInMonth = currentDate.clone().endOf("jMonth").jDate();
  const emptyDays = (firstDayOfMonth + 1) % 7;

  const prevMonth = currentDate.clone().subtract(1, "jMonth");
  const daysInPrevMonth = prevMonth.clone().endOf("jMonth").jDate();
  const prevMonthStartDay = daysInPrevMonth - emptyDays + 1;

  const totalCells = 42;

  const isToday = (date) => {
    const today = jalaliMoment();
    return (
      date.jDate() === today.jDate() &&
      date.jMonth() === today.jMonth() &&
      date.jYear() === today.jYear()
    );
  };

  const isSelected = (date) => {
    if (!selectedDate) return false;
    return (
      date.jDate() === selectedDate.jDate() &&
      date.jMonth() === selectedDate.jMonth() &&
      date.jYear() === selectedDate.jYear()
    );
  };

  const isCurrentMonthToday = () => {
    const today = jalaliMoment();
    return (
      currentDate.jMonth() === today.jMonth() &&
      currentDate.jYear() === today.jYear()
    );
  };

  const isTodaySelected = () => {
    if (!selectedDate) return false;
    const today = jalaliMoment();
    return (
      selectedDate.jDate() === today.jDate() &&
      selectedDate.jMonth() === today.jMonth() &&
      selectedDate.jYear() === today.jYear()
    );
  };

  const changeMonth = (delta) => {
    setCurrentDate((prev) => prev.clone().add(delta, "jMonth"));
  };

  const goToToday = () => {
    const today = jalaliMoment().locale("fa");
    setCurrentDate(today);
    if (typeof onDateSelect === "function") {
      onDateSelect(today);
    }
  };

  const showTodayButton = !isCurrentMonthToday() || !isTodaySelected();

  const handleDateClick = (day, isCurrentMonth = true, isPrevMonth = false) => {
    let targetDate;
    if (isCurrentMonth) {
      targetDate = currentDate.clone().jDate(day);
    } else if (isPrevMonth) {
      targetDate = currentDate.clone().subtract(1, "jMonth").jDate(day);
    } else {
      targetDate = currentDate.clone().add(1, "jMonth").jDate(day);
    }
    if (typeof onDateSelect === "function") {
      onDateSelect(targetDate);
    }
  };

  const renderDay = (day, isCurrentMonth = true, isPrevMonth = false) => {
    let cellDate;
    if (isCurrentMonth) {
      cellDate = currentDate.clone().jDate(day);
    } else if (isPrevMonth) {
      cellDate = currentDate.clone().subtract(1, "jMonth").jDate(day);
    } else {
      cellDate = currentDate.clone().add(1, "jMonth").jDate(day);
    }

    const isDayToday = isToday(cellDate);
    const isDaySelected = isSelected(cellDate);
    const isFriday = cellDate.day() === 5;

    const getDayTextStyle = () => {
      if (isDaySelected) return "bg-primary text-white font-medium";
      if (isFriday) return "text-red-500 bg-red-500/10";
      if (!isCurrentMonth) return "text-gray-400 opacity-50";
      return "text-gray-200 hover:bg-white/10";
    };

    const getTodayRingStyle = () => {
      if (isDaySelected) return "";
      if (isFriday) return "border border-dashed border-red-500/80";
      return "border border-dashed border-primary/80";
    };

    return (
      <div
        key={`${
          isCurrentMonth ? "current" : isPrevMonth ? "prev" : "next"
        }-${day}`}
        onClick={() => handleDateClick(day, isCurrentMonth, isPrevMonth)}
        className={`
          relative p-0 rounded-2xl text-xs transition-all cursor-pointer
          h-6 w-6 mx-auto flex items-center justify-center
          hover:scale-110 hover:shadow-md
          ${getDayTextStyle()}
          ${isDayToday ? `${getTodayRingStyle()} scale-110 shadow-lg` : ""}
        `}
      >
        {day}
      </div>
    );
  };

  const renderCalendarGrid = () => {
    const cells = [];

    for (let i = 0; i < emptyDays; i++) {
      cells.push(renderDay(prevMonthStartDay + i, false, true));
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(renderDay(day, true));
    }

    const remainingCells = totalCells - cells.length;
    for (let day = 1; day <= remainingCells; day++) {
      cells.push(renderDay(day, false, false));
    }

    return cells;
  };

  return (
    <div className="w-full">
      <div className="relative flex flex-col items-center justify-center gap-0.5 p-0 overflow-hidden text-center transition-all duration-500 rounded-xl group">
        <BaseCardWidget size="baseComp">
          <PersianRibbon />

          <div className="flex flex-col h-full w-full">
            <div className="flex flex-col w-full h-full gap-2 py-1">
              {/* تقویم اصلی - کاملاً ریسپانسیو */}
              <div
                dir="rtl"
                data-date-picker
                className={`
                  w-full max-w-sm mx-auto
                  bg-/5 backdrop-blur-  border-white/10 rounded-xl p-0 sm:p-0
                  ${className}
                `}
              >
                {/* Header - ماه و سال و دکمه‌ها */}
                <div className="flex items-center justify-between mb-2 sm:mb-3 text-white text-xs sm:text-sm">
                  <div className="flex items-center gap-1 sm:gap-2">
                    <FaRegCalendarDays size={14} className="opacity-70" />
                    <span className="tracking-tight">
                      {currentDate.format("dddd، jD jMMMM jYYYY")}
                    </span>
                  </div>
                  <div className="flex gap-0.5 sm:gap-1">
                    {showTodayButton && (
                      <button
                        onClick={goToToday}
                        className="flex items-center justify-center rounded-full h-6 w-6 sm:h-7 sm:w-7 text-gray-300 opacity-70 hover:bg-white/10 hover:opacity-100 transition-colors duration-300"
                        data-tooltip-id="today-button"
                        data-tooltip-content="امروز"
                      >
                        <TfiBackRight size={11} />
                      </button>
                    )}
                    <button
                      onClick={() => changeMonth(-1)}
                      className="flex items-center justify-center rounded-full h-6 w-6 sm:h-7 sm:w-7 text-gray-300 opacity-70 hover:bg-white/10 hover:opacity-100 transition-colors duration-300"
                    >
                      <FaChevronRight size={11} />
                    </button>
                    <button
                      onClick={() => changeMonth(1)}
                      className="flex items-center justify-center rounded-full h-6 w-6 sm:h-7 sm:w-7 text-gray-300 opacity-70 hover:bg-white/10 hover:opacity-100 transition-colors duration-300"
                    >
                      <FaChevronLeft size={11} />
                    </button>
                  </div>
                </div>

                {/* روزهای هفته */}
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-1 sm:mb-2">
                  {WEEKDAYS.map((weekday, index) => (
                    <div
                      key={weekday}
                      className={`
                        h-6 sm:h-7 flex items-center justify-center text-[11px] sm:text-xs font-medium
                        ${index === 6 ? "text-red-400" : "text-gray-300"}
                      `}
                    >
                      {weekday}
                    </div>
                  ))}
                </div>

                {/* شبکه روزهای ماه */}
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                  {renderCalendarGrid()}
                </div>
              </div>

              <div className="w-full border-t border-white/10 my-3 sm:my-4"></div>
              <div className="flex justify-between gap-0.5 px-1 rounded-2xl bg-white/5"></div>
            </div>
            <MaintenanceBanner />
          </div>
          <Tooltip id="today-button" className="tooltip fixed" />
        </BaseCardWidget>
      </div>
    </div>
  );
}
