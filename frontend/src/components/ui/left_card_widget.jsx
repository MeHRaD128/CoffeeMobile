"use client";
import { useCombined } from "@/app/providers/datetime_provider";
import DigitalClock from "@/shared/ui/clock/digital_clock";

export default function LeftCardWidget() {
  const { timeData, getTodayInfo, DateTime } = useCombined();
  const adjustedHour = parseInt(timeData?.time24?.hour?.en || "0") - 1;
  const hourStr = adjustedHour < 10 ? `0${adjustedHour}` : adjustedHour;
  const today = getTodayInfo();
  const todayInfo = today.info || {};

  return (
    <div className="grid grid-cols-2 grid-rows-2 w-full h-full bg-white/5 border border-white/10 rounded-2xl p-1 backdrop-blur-md backdrop-saturate-150 shadow-md transition-all duration-300 hover:shadow-lg justify-center items-center gap-0 text-white font-vazirmatn text-sm text-center">
      <DigitalClock />

      <div className="relative flex flex-col items-center justify-center gap-0.5 p-1 overflow-hidden text-center transition-all duration-500 rounded-xl group">
        <div className="absolute inset-0 z-20 group">
          <button
            type="button"
            className="btn cursor-pointer m-1.5 h-5 w-5 p-0 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"
          >
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 512 512"
              height="12"
              width="12"
            >
              <path d="M487.4 315.7l-42.6-24.6c4.3-23.2 4.3-47 0-70.2l42.6-24.6c4.9-2.8 7.1-8.6 5.5-14-11.1-35.6-30-67.8-54.7-94.6-3.8-4.1-10-5.1-14.8-2.3L380.8 110c-17.9-15.4-38.5-27.3-60.8-35.1V25.8c0-5.6-3.9-10.5-9.4-11.7-36.7-8.2-74.3-7.8-109.2 0-5.5 1.2-9.4 6.1-9.4 11.7V75c-22.2 7.9-42.8 19.8-60.8 35.1L88.7 85.5c-4.9-2.8-11-1.9-14.8 2.3-24.7 26.7-43.6 58.9-54.7 94.6-1.7 5.4.6 11.2 5.5 14L67.3 221c-4.3 23.2-4.3 47 0 70.2l-42.6 24.6c-4.9 2.8-7.1 8.6-5.5 14 11.1 35.6 30 67.8 54.7 94.6 3.8 4.1 10 5.1 14.8 2.3l42.6-24.6c17.9 15.4 38.5 27.3 60.8 35.1v49.2c0 5.6 3.9 10.5 9.4 11.7 36.7 8.2 74.3 7.8 109.2 0 5.5-1.2 9.4-6.1 9.4-11.7v-49.2c22.2-7.9 42.8-19.8 60.8-35.1l42.6 24.6c4.9 2.8 11 1.9 14.8-2.3 24.7-26.7 43.6-58.9 54.7-94.6 1.5-5.5-.7-11.3-5.6-14.1zM256 336c-44.1 0-80-35.9-80-80s35.9-80 80-80 80 35.9 80 80-35.9 80-80 80z"></path>
            </svg>
          </button>
        </div>
        <div className="absolute px-2 py-0.5 text-xs transform rotate-45 shadow-xl text-white bg-red-700 -right-10 w-28 top-1">
          <div className="relative z-10 font-normal tracking-wide">تعطیل</div>
        </div>
        <div className="absolute w-2 h-2 rounded-full top-2 left-2 bg-red-500/30 animate-pulse"></div>
        <div className="absolute bottom-2 right-2 w-1.5 h-1.5 bg-red-500/20 rounded-full animate-pulse delay-300"></div>
        <div className="flex flex-col items-center justify-center gap-4 mt-0.5">
          <span className="text-base leading-none drop-shadow-md mb-4">
            {DateTime.solar.weekDay}
          </span>
          <div className="text-7xl font-bold leading-none h-[0.3em] flex items-center drop-shadow-md">
            {DateTime.solar.day}
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-medium transition-all duration-200 drop-shadow-md">
              {DateTime.solar.monthName} {DateTime.solar.year}
            </span>
            <div className="text-xs opacity-90 drop-shadow-md px-0.5" dir="ltr">
              <span>
                {DateTime.gregorian.year}/{DateTime.gregorian.month}/
                {DateTime.gregorian.day}
              </span>
              <span className="mx-1"></span>
              <span>
                {DateTime.lunar.year}/{DateTime.lunar.month}/
                {DateTime.lunar.day}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mb-40! border-t border-white/10 my-3 sm:my-4"></div>
      <div className="mb-40! border-t border-white/10 my-3 sm:my-4"></div>
    </div>
  );
}
