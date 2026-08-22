import { useCombined } from "@/app/providers/datetime_provider";
import BaseCardWidget from "@/shared/ui/card/base_card_widget";
import {
  WiDaySunny,
  WiCloudy,
  WiRain,
  WiSnow,
  WiThunderstorm,
} from "react-icons/wi";
import PersianRibbon from "@/shared/ui/common/persian_ribbon";
import MaintenanceBanner from "@/shared/ui/common/maintenance_banner";

export default function WeatherCardWidget() {
  const { timeData, loading, realTime } = useCombined();
  const adjustedHour = parseInt(timeData?.time24?.hour?.en || "0") - 1;
  const hourStr = adjustedHour < 10 ? `0${adjustedHour}` : adjustedHour;

  const day = timeData?.date.day.number.fa;
  const month = timeData?.date.month.name;
  const year = timeData?.date.year.number.fa;
  const weekDay = timeData?.date.weekday.name;

  return (
    <div className="weather-card-widget">
      <div className="relative flex flex-col items-center justify-center gap-0.5 p-0 overflow-hidden text-center transition-all duration-500 rounded-xl group">
        <BaseCardWidget size="baseComp">
          <PersianRibbon />

          <div className="flex flex-col h-full w-full">
            {/* ========================== Title Box ========================== */}
            <div className="relative select-none z-20 pb-2 flex items-center justify-between w-full">
              <div className="flex items-center gap-x-0.5">
                <button
                  type="button"
                  className="btn cursor-pointer  h-6 w-6 p-0 flex items-center justify-center rounded-full border-none! shadow-none!   btn-xs active:translate-y-0!"
                >
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    strokeWidth="0"
                    viewBox="0 0 512 512"
                    className="text-content opacity-70 hover:opacity-100"
                    height="12"
                    width="12"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M495.9 166.6c3.2 8.7 .5 18.4-6.4 24.6l-43.3 39.4c1.1 8.3 1.7 16.8 1.7 25.4s-.6 17.1-1.7 25.4l43.3 39.4c6.9 6.2 9.6 15.9 6.4 24.6c-4.4 11.9-9.7 23.3-15.8 34.3l-4.7 8.1c-6.6 11-14 21.4-22.1 31.2c-5.9 7.2-15.7 9.6-24.5 6.8l-55.7-17.7c-13.4 10.3-28.2 18.9-44 25.4l-12.5 57.1c-2 9.1-9 16.3-18.2 17.8c-13.8 2.3-28 3.5-42.5 3.5s-28.7-1.2-42.5-3.5c-9.2-1.5-16.2-8.7-18.2-17.8l-12.5-57.1c-15.8-6.5-30.6-15.1-44-25.4L83.1 425.9c-8.8 2.8-18.6 .3-24.5-6.8c-8.1-9.8-15.5-20.2-22.1-31.2l-4.7-8.1c-6.1-11-11.4-22.4-15.8-34.3c-3.2-8.7-.5-18.4 6.4-24.6l43.3-39.4C64.6 273.1 64 264.6 64 256s.6-17.1 1.7-25.4L22.4 191.2c-6.9-6.2-9.6-15.9-6.4-24.6c4.4-11.9 9.7-23.3 15.8-34.3l4.7-8.1c6.6-11 14-21.4 22.1-31.2c5.9-7.2 15.7-9.6 24.5-6.8l55.7 17.7c13.4-10.3 28.2-18.9 44-25.4l12.5-57.1c2-9.1 9-16.3 18.2-17.8C227.3 1.2 241.5 0 256 0s28.7 1.2 42.5 3.5c9.2 1.5 16.2 8.7 18.2 17.8l12.5 57.1c15.8 6.5 30.6 15.1 44 25.4l55.7-17.7c8.8-2.8 18.6-.3 24.5 6.8c8.1 9.8 15.5 20.2 22.1 31.2l4.7 8.1c6.1 11 11.4 22.4 15.8 34.3zM256 336a80 80 0 1 0 0-160 80 80 0 1 0 0 160z"></path>
                  </svg>
                </button>
              </div>
              <div className="flex items-center gap-1">
                <div className="relative tracking-tight">
                  <h3>وضعیت هوا</h3>
                </div>
                <div className="relative opacity-70">
                  <WiDaySunny size={20} />
                </div>
              </div>
            </div>

            <div className="flex flex-col w-full h-full gap-2 py-1">
              {/* ========================== First Box ========================== */}
              <div className="relative p-2 overflow-hidden border undefined rounded-2xl border-white/5 min-h-28 max-h-28 bg-gray-500/5">
                <div className="absolute inset-0 bg-linear-to-br from-base-200/80 to-base-200/60"></div>
                <div className="relative z-10 flex items-center justify-between py-1">
                  <div
                    data-v-db5fe2ec=""
                    data-v-a24fd4ab=""
                    className="flex justify-center w-16 h-14"
                  >
                    <div data-v-db5fe2ec="" className="flex relative">
                      <svg
                        data-v-db5fe2ec=""
                        width="40"
                        height="30"
                        viewBox="0 0 50 38"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="size-11"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M49.4967 25.0984C49.4967 18.3164 43.974 12.8168 37.1548 12.7995V12.7992C37.1548 6.00649 31.6148 0.499871 24.7808 0.499871C17.9468 0.499871 12.4067 6.00649 12.4067 12.7992V12.7995C12.396 12.7995 12.3853 12.7992 12.3745 12.7992C5.54049 12.7992 0.000487392 18.3058 0.000487392 25.0984C0.000487392 31.8911 5.54049 37.3977 12.3745 37.3977C12.4822 37.3977 12.5896 37.3963 12.6968 37.3936V37.3977H37.4449V37.3936C44.1299 37.2237 49.4967 31.7841 49.4967 25.0984V25.0984Z"
                          fill="#D3E3F3"
                        ></path>
                      </svg>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 p-2">
                    <span className="text-xs font-medium text-muted drop-shadow-lg"></span>
                    <span className="flex items-baseline gap-1.5 text-4xl font-bold leading-none text-base-content drop-shadow-lg">
                      0
                      <span className="text-xl font-medium text-base-content/90 drop-shadow-lg">
                        °C
                      </span>
                    </span>
                    <span className="text-xs leading-tight text-muted drop-shadow-lg">
                      {" "}
                      •{" "}
                    </span>
                  </div>
                  {/* <div className="w-20 h-20 rounded-lg animate-pulse bg-base-300/50"></div> */}
                </div>
              </div>
              {/* ========================== Bottom items ========================== */}
              <div className="p-2 border rounded-2xl bg-base-200/40 border-white/5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="inline-block ">
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5">
                      <svg
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 text-muted"
                        height="1em"
                        width="1em"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M5 8h8.5a2.5 2.5 0 1 0 -2.34 -3.24"></path>
                        <path d="M3 12h15.5a2.5 2.5 0 1 1 -2.34 3.24"></path>
                        <path d="M4 16h5.5a2.5 2.5 0 1 1 -2.34 3.24"></path>
                      </svg>
                      <span className="text-xs font-medium text-muted">
                        0 m/s
                      </span>
                    </div>
                  </div>
                  <div className="inline-block ">
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5">
                      <svg
                        stroke="currentColor"
                        fill="currentColor"
                        strokeWidth="0"
                        version="1.1"
                        id="Layer_1"
                        x="0px"
                        y="0px"
                        viewBox="0 0 30 30"
                        className="w-4 h-4 text-muted"
                        height="1em"
                        width="1em"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M7.56,17.19c0-0.88,0.24-1.89,0.72-3.03s1.1-2.25,1.86-3.31c1.56-2.06,2.92-3.62,4.06-4.67l0.75-0.72
                        c0.25,0.26,0.53,0.5,0.83,0.72c0.41,0.42,1.04,1.11,1.88,2.09s1.57,1.85,2.17,2.65c0.71,1.01,1.32,2.1,1.81,3.25
	s0.74,2.16,0.74,3.03c0,1-0.19,1.95-0.58,2.86c-0.39,0.91-0.91,1.7-1.57,2.36c-0.66,0.66-1.45,1.19-2.37,1.58
	c-0.92,0.39-1.89,0.59-2.91,0.59c-1,0-1.95-0.19-2.86-0.57c-0.91-0.38-1.7-0.89-2.36-1.55c-0.66-0.65-1.19-1.44-1.58-2.35
	S7.56,18.23,7.56,17.19z M9.82,14.26c0,0.83,0.17,1.49,0.52,1.99c0.35,0.49,0.88,0.74,1.59,0.74c0.72,0,1.25-0.25,1.61-0.74
	c0.35-0.49,0.53-1.15,0.54-1.99c-0.01-0.84-0.19-1.5-0.54-2c-0.35-0.49-0.89-0.74-1.61-0.74c-0.71,0-1.24,0.25-1.59,0.74
	C9.99,12.76,9.82,13.42,9.82,14.26z M11.39,14.26c0-0.15,0-0.27,0-0.35s0.01-0.19,0.02-0.33c0.01-0.14,0.02-0.25,0.05-0.32
	s0.05-0.16,0.09-0.24c0.04-0.08,0.09-0.15,0.15-0.18c0.07-0.04,0.14-0.06,0.23-0.06c0.14,0,0.25,0.04,0.33,0.12s0.14,0.21,0.17,0.38
	c0.03,0.18,0.05,0.32,0.06,0.45s0.01,0.3,0.01,0.52c0,0.23,0,0.4-0.01,0.52c-0.01,0.12-0.03,0.27-0.06,0.45
	c-0.03,0.17-0.09,0.3-0.17,0.38s-0.19,0.12-0.33,0.12c-0.09,0-0.16-0.02-0.23-0.06c-0.07-0.04-0.12-0.1-0.15-0.18
	c-0.04-0.08-0.07-0.17-0.09-0.24c-0.02-0.08-0.04-0.19-0.05-0.32c-0.01-0.14-0.02-0.25-0.02-0.32S11.39,14.41,11.39,14.26z
	 M11.98,22.01h1.32l4.99-10.74h-1.35L11.98,22.01z M16.28,19.02c0.01,0.84,0.2,1.5,0.55,2c0.35,0.49,0.89,0.74,1.6,0.74
	c0.72,0,1.25-0.25,1.6-0.74c0.35-0.49,0.52-1.16,0.53-2c-0.01-0.84-0.18-1.5-0.53-1.99c-0.35-0.49-0.88-0.74-1.6-0.74
	c-0.71,0-1.25,0.25-1.6,0.74C16.47,17.52,16.29,18.18,16.28,19.02z M17.85,19.02c0-0.23,0-0.4,0.01-0.52
	c0.01-0.12,0.03-0.27,0.06-0.45s0.09-0.3,0.17-0.38s0.19-0.12,0.33-0.12c0.09,0,0.17,0.02,0.24,0.06c0.07,0.04,0.12,0.1,0.16,0.19
	c0.04,0.09,0.07,0.17,0.1,0.24s0.04,0.18,0.05,0.32l0.01,0.32l0,0.34c0,0.16,0,0.28,0,0.35l-0.01,0.32l-0.05,0.32l-0.1,0.24
	l-0.16,0.19l-0.24,0.06c-0.14,0-0.25-0.04-0.33-0.12s-0.14-0.21-0.17-0.38c-0.03-0.18-0.05-0.33-0.06-0.45S17.85,19.25,17.85,19.02z
	"
                        ></path>
                      </svg>
                      <span className="text-xs font-medium text-muted">0%</span>
                    </div>
                  </div>
                  <div className="inline-block ">
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5">
                      <svg
                        stroke="currentColor"
                        fill="currentColor"
                        strokeWidth="0"
                        version="1.1"
                        id="Layer_1"
                        x="0px"
                        y="0px"
                        viewBox="0 0 30 30"
                        className="w-4 h-4 text-muted"
                        height="1em"
                        width="1em"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M3.89,17.6c0-0.99,0.31-1.88,0.93-2.65s1.41-1.27,2.38-1.49c0.26-1.17,0.85-2.14,1.78-2.88c0.93-0.75,2-1.12,3.22-1.12
                        c1.18,0,2.24,0.36,3.16,1.09c0.93,0.73,1.53,1.66,1.8,2.8h0.27c1.18,0,2.18,0.41,3.01,1.24s1.25,1.83,1.25,3
	c0,1.18-0.42,2.18-1.25,3.01s-1.83,1.25-3.01,1.25H8.16c-0.58,0-1.13-0.11-1.65-0.34S5.52,21,5.14,20.62
	c-0.38-0.38-0.68-0.84-0.91-1.36S3.89,18.17,3.89,17.6z M5.34,17.6c0,0.76,0.28,1.42,0.82,1.96s1.21,0.82,1.99,0.82h9.28
	c0.77,0,1.44-0.27,1.99-0.82c0.55-0.55,0.83-1.2,0.83-1.96c0-0.76-0.27-1.42-0.83-1.96c-0.55-0.54-1.21-0.82-1.99-0.82h-1.39
	c-0.1,0-0.15-0.05-0.15-0.15l-0.07-0.49c-0.1-0.94-0.5-1.73-1.19-2.35s-1.51-0.93-2.45-0.93c-0.94,0-1.76,0.31-2.46,0.94
	c-0.7,0.62-1.09,1.41-1.18,2.34l-0.07,0.42c0,0.1-0.05,0.15-0.16,0.15l-0.45,0.07c-0.72,0.06-1.32,0.36-1.81,0.89
	C5.59,16.24,5.34,16.87,5.34,17.6z M14.19,8.88c-0.1,0.09-0.08,0.16,0.07,0.21c0.43,0.19,0.79,0.37,1.08,0.55
	c0.11,0.03,0.19,0.02,0.22-0.03c0.61-0.57,1.31-0.86,2.12-0.86c0.81,0,1.5,0.27,2.1,0.81c0.59,0.54,0.92,1.21,0.99,2l0.09,0.64h1.42
	c0.65,0,1.21,0.23,1.68,0.7c0.47,0.47,0.7,1.02,0.7,1.66c0,0.6-0.21,1.12-0.62,1.57s-0.92,0.7-1.53,0.77c-0.1,0-0.15,0.05-0.15,0.16
	v1.13c0,0.11,0.05,0.16,0.15,0.16c1.01-0.06,1.86-0.46,2.55-1.19s1.04-1.6,1.04-2.6c0-1.06-0.37-1.96-1.12-2.7
	c-0.75-0.75-1.65-1.12-2.7-1.12h-0.15c-0.26-1-0.81-1.82-1.65-2.47c-0.83-0.65-1.77-0.97-2.8-0.97C16.28,7.29,15.11,7.82,14.19,8.88
	z"
                        ></path>
                      </svg>
                      <span className="text-xs font-medium text-muted">0%</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* ========================== Bottom space ========================== */}
              <div className="flex justify-between gap-0.5 px-1  rounded-2xl bg-base-200/40"></div>
            </div>
            <MaintenanceBanner />
          </div>
        </BaseCardWidget>
      </div>
    </div>
  );
}
