"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import arabic from "react-date-object/calendars/arabic";
import arabic_fa from "react-date-object/locales/arabic_fa";
import gregorian_en from "react-date-object/locales/gregorian_en";

const CombinedContext = createContext();

export function DateTimeProvider({ children }) {
  const [loading, setLoading] = useState(false);

  // 👈 داده‌های لحظه‌ای (ساعت، شمسی، قمری، مناسبت)
  const [DateTime, setDateTime] = useState({
    clock: "", // ساعت ۲۴
    clock12: "", // ساعت ۱۲ (با AM/PM)
    clock12WithoutAMPM: "", // ساعت ۱۲ بدون AM/PM
    ampm: "", // فقط AM یا PM
    solar: {
      year: "",
      month: "",
      day: "",
      hour: "",
      hour12: "", // ساعت ۱۲ شمسی
      minute: "",
      second: "",
      monthName: "",
      weekDay: "",
    },
    gregorian: {
      year: "",
      month: "",
      day: "",
      hour: "",
      hour12: "", // ساعت ۱۲ میلادی
      minute: "",
      second: "",
      monthName: "",
      weekDay: "",
    },
    lunar: {
      year: "",
      month: "",
      day: "",
      monthName: "",
    },
    events: {
      isHoliday: false,
      occasion: "",
    },
  });

  // تابع کمکی برای تبدیل ساعت ۲۴ به ۱۲
  const convertTo12Hour = (hour24) => {
    let hour12 = hour24 % 12;
    hour12 = hour12 === 0 ? 12 : hour12;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return { hour12, ampm };
  };

  // 2. به‌روزرسانی لحظه‌ای (ساعت، تاریخ شمسی و قمری)
  useEffect(() => {
    const updateLiveData = () => {
      const now = new Date();
      const tehranTime = new Date(
        now.toLocaleString("en-US", { timeZone: "Asia/Tehran" })
      );

      // ساعت‌ها
      const hour24 = tehranTime.getHours();
      const minute = tehranTime.getMinutes();
      const second = tehranTime.getSeconds();
      const { hour12, ampm } = convertTo12Hour(hour24);

      // فرمت ساعت ۱۲ با صفر جلو
      const hour12Formatted = hour12 < 10 ? `0${hour12}` : hour12;
      const minuteFormatted = minute < 10 ? `0${minute}` : minute;

      // تاریخ شمسی
      const solarDate = new DateObject({
        date: tehranTime,
        calendar: persian,
        locale: persian_fa,
      });

      // ساعت شمسی (با استفاده از ساعت میلادی چون خود DateObject مدیریت میکنه)
      const solarHour24 = solarDate.hour;
      const { hour12: solarHour12, ampm: solarAmpm } =
        convertTo12Hour(solarHour24);

      const gregorianDate = new DateObject({
        date: tehranTime,
        locale: gregorian_en,
      });

      // تاریخ قمری
      const lunarDate = new DateObject({
        date: tehranTime,
        calendar: arabic,
        locale: arabic_fa,
      });

      setDateTime({
        // ساعت‌ها
        clock: `${hour24 < 10 ? `0${hour24}` : hour24}:${minuteFormatted}:${
          second < 10 ? `0${second}` : second
        }`,
        clock12: `${hour12Formatted}:${minuteFormatted} ${ampm}`,
        clock12WithoutAMPM: `${hour12Formatted}:${minuteFormatted}`,
        ampm: ampm,
        timeZone: "Asia/Tehran",
        timeZoneOffset: "+03:30",

        // تاریخ شمسی با ساعت ۲۴ و ۱۲
        solar: {
          year: solarDate.year,
          month: solarDate.month.index,
          day: solarDate.day,
          hour: solarHour24,
          hour12: solarHour12,
          minute: solarDate.minute,
          second: solarDate.second,
          monthName: solarDate.month.name,
          weekDay: solarDate.weekDay.name,
        },

        // تاریخ میلادی با ساعت ۲۴ و ۱۲
        gregorian: {
          year: gregorianDate.year,
          month: gregorianDate.month.index,
          day: gregorianDate.day,
          hour: hour24,
          hour12: hour12,
          minute: minute,
          second: second,
          monthName: gregorianDate.month.name,
          weekDay: gregorianDate.weekDay.name,
        },

        // تاریخ قمری
        lunar: {
          year: lunarDate.year,
          month: lunarDate.month.index,
          day: lunarDate.day,
          monthName: lunarDate.month.name,
          weekDay: lunarDate.weekDay.name,
        },

        events: {
          isHoliday: false,
          occasion: "",
        },
      });
    };

    updateLiveData();
    const interval = setInterval(updateLiveData, 1000);
    return () => clearInterval(interval);
  }, []);

  // 4. توابع کمکی
  const getTodayInfo = () => {
    return { month: 1, day: 1, info: null };
  };

  const getMonthDays = (month) => {
    return [];
  };

  const getDayInfo = (month, day) => {
    return null;
  };

  const getMonthHolidays = (month) => {
    return [];
  };

  const getDayEvents = (month, day) => {
    return [];
  };

  const getYearHolidays = () => {
    return [];
  };

  const solarToGregorian = (month, day) => {
    return null;
  };

  const getDayName = (dayWeek) => {
    const map = {
      ش: "شنبه",
      ی: "یکشنبه",
      د: "دوشنبه",
      س: "سه‌شنبه",
      چ: "چهارشنبه",
      پ: "پنجشنبه",
      ج: "جمعه",
    };
    return map[dayWeek] || dayWeek || "نامشخص";
  };

  // 5. خروجی Context
  const value = {
    loading,
    DateTime,
    getTodayInfo,
    getMonthDays,
    getDayInfo,
    getMonthHolidays,
    getDayEvents,
    getYearHolidays,
    solarToGregorian,
    getDayName,
    currentYear: 1405,
  };

  return (
    <CombinedContext.Provider value={value}>
      {children}
    </CombinedContext.Provider>
  );
}

export const useCombined = () => {
  const context = useContext(CombinedContext);
  if (!context) throw new Error("useCombined باید داخل DateTimeProvider باشه");
  return context;
};
