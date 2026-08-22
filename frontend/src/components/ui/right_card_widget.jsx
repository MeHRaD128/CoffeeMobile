"use client";
import { useCombined } from "@/app/providers/datetime_provider";
import { FaClock } from "react-icons/fa6";

export default function RightCardWidget() {
  const { timeData, loading, realTime, DateTime } = useCombined();
  const day = timeData?.date.day.number.fa;
  const month = timeData?.date.month.name;
  const year = timeData?.date.year.number.fa;
  const weekDay = timeData?.date.weekday.name;
  const hourGregorian = DateTime.gregorian.hour;
  const hourStr = hourGregorian < 10 ? `0${hourGregorian}` : hourGregorian;
  const minuteGregorian = DateTime.gregorian.minute;
  const minuteStr =
    minuteGregorian < 10 ? `0${minuteGregorian}` : minuteGregorian;

  return (
    <div className="w-full h-full bg-white/5 border border-white/10 rounded-2xl gap-1 p-2 backdrop-blur-md backdrop-saturate-150 shadow-md transition-all duration-300 hover:shadow-lg flex flex-col justify-center items-center text-white font-vazirmatn">
      <div className="text-1xl font-semibold">
        {DateTime.gregorian.weekDay}, {DateTime.gregorian.monthName}{" "}
        {DateTime.gregorian.day}
      </div>
      <div className="text-7xl font-black">
        {hourStr}:{minuteStr}
      </div>
      <div className="flex gap-1">
        <span>
          <FaClock />
        </span>
        <span>No Alarm</span>
      </div>
      <div
        dir="rtl"
        className="w-full h-full p-2 border undefined rounded-2xl border-white/5 min-h-50 max-h-50 bg-gray-500/5 overflow-scroll"
      >
        <div className="flex px-1 text-xl">اطلاعات امروز</div>
        <div className="grid grid-cols-2">
          <div className="flex flex-col">
            <span className="text-gray-400">زمان</span>
            <span>
              {hourStr}:{minuteStr}:{DateTime.solar.second}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400">ماه</span>
            <span>
              {DateTime.solar.monthName} {"ماه"}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400">روز هفته</span>
            <span>{DateTime.solar.weekDay}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400">منطقه زمانی</span>
            <span>{DateTime.timeZone}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400">اختلاف زمانی</span>
            <span>{DateTime.timeZoneOffset}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-400">رویداد</span>
            <span className="text-sm p-1 mr-1 bg-gray-500/9 border border-white/5 rounded-xl">
              {DateTime.events.occasion || "رویدادی نیست!"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
