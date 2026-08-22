import React from "react";
import { FaNetworkWired } from "react-icons/fa";
import { IoIosWifi } from "react-icons/io";
import { AiOutlineGlobal } from "react-icons/ai";
import { BsWifi, BsGlobe, BsPlug, BsXOctagon } from "react-icons/bs";
import { FaArrowUp, FaArrowDown, FaSignal } from "react-icons/fa";
import BaseCardWidget from "@/shared/ui/card/base_card_widget";
import MaintenanceBanner from "@/shared/ui/common/maintenance_banner";
import PersianRibbon from "@/shared/ui/common/persian_ribbon";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

export default function NetworkCardWidget() {
  return (
    <div className="network-card-widget">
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
                  <h3>وضعیت شبکه</h3>
                </div>
                <div className="relative opacity-70">
                  <IoIosWifi />
                </div>
              </div>
            </div>

            <div className="flex flex-col w-full h-full gap-2 py-1">
              {/* ========================== First Box ========================== */}
              <div className="relative p-2 overflow-hidden border undefined rounded-2xl border-white/5 min-h-28 max-h-28 bg-gray-500/5">
                <div className="absolute inset-0 bg-linear-to-br from-base-200/80 to-base-200/60"></div>
                <div className="relative z-10 flex items-center justify-between py-1 px-1">
                  <div
                    data-v-db5fe2ec=""
                    data-v-a24fd4ab=""
                    className="flex justify-center w-16 h-14"
                  >
                    <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary bg-green-600 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 border border-black/50 bg-green-700 bg-primary/80"></span>
                    </span>
                    <div data-v-db5fe2ec="" className="flex relative">
                      <FaNetworkWired size={"50px"} />
                    </div>
                  </div>
                  <div className="flex flex-col gap- p-0 items-center">
                    <span className="text-xs font-medium text-muted drop-shadow-lg"></span>
                    <span className="text-x font-medium text-muted text-gray-200">
                      IP address
                    </span>
                    <div
                      className="relative text-content bg-base-200/50 px-3 py-2 rounded-xl backdrop-blur-sm disabled-blur-mode cursor-pointer"
                      data-tooltip-id="copy-ip"
                      data-tooltip-content="کپی"
                      data-tooltip-place="top"
                    >
                      <span className="text-4xl font-medium text-base-content/90 drop-shadow-lg">
                        127.0.0.1
                      </span>
                    </div>
                    <span className="text-xs font-medium text-muted text-gray-200">
                      {" "}
                      Tehran{" "}
                    </span>
                  </div>
                  {/* <div className="w-20 h-20 rounded-lg animate-pulse bg-base-300/50"></div> */}
                </div>
              </div>
              {/* ========================== Bottom items ========================== */}
              <div className="p-2 border rounded-2xl bg-base-200/40 border-white/5 bg-gray-500/5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div
                    className="inline-block"
                    data-tooltip-id="internet-ping"
                    data-tooltip-content="زمان پاسخ"
                    data-tooltip-place="top"
                  >
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5 bg-gray-500/5">
                      <FaSignal />
                      <span className="text-xs font-medium text-muted">
                        0 m/s
                      </span>
                    </div>
                  </div>
                  <div
                    className="inline-block"
                    data-tooltip-id="internet-upload"
                    data-tooltip-content="سرعت آپلود"
                    data-tooltip-place="top"
                  >
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5 bg-gray-500/5">
                      <FaArrowUp size={"15px"} />
                      <span className="text-xs font-medium text-muted">
                        0.0 kB
                      </span>
                    </div>
                  </div>
                  <div
                    className="inline-block"
                    data-tooltip-id="internet-download"
                    data-tooltip-content="سرعت دانلود"
                    data-tooltip-place="top"
                  >
                    <div className="flex items-center justify-center gap-1.5 py-2 transition-colors border rounded-xl border-white/5 bg-gray-500/5">
                      <FaArrowDown />
                      <span className="text-xs font-medium text-muted">
                        0.0 kB
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {/* ========================== Bottom space ========================== */}
              <div className="flex justify-between gap-0.5 px-1  rounded-2xl bg-base-200/40"></div>
            </div>
            <MaintenanceBanner />
          </div>
          <Tooltip id="copy-ip" className="tooltip fixed" />
          <Tooltip id="internet-ping" className="tooltip fixed" />
          <Tooltip id="internet-upload" className="tooltip fixed" />
          <Tooltip id="internet-download" className="tooltip fixed" />
        </BaseCardWidget>
      </div>
    </div>
  );
}
