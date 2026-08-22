"use client";
import Image from "next/image";
import { IoPower, IoAdd } from "react-icons/io5";
import { useEffect, useState, useRef } from "react";
import { AiOutlineGlobal } from "react-icons/ai";
import { useCombined } from "@/app/providers/datetime_provider";
import AnalogClock from "@/shared/analog_clock";
import BaseCardWidget from "@/shared/ui/card/base_card_widget";
import LiquidGlass from "liquid-glass-react";
import LeftSection from "./left_section";
import CenterSection from "./center_section";
import MenuDrawer from "@/shared/MenuDrawer";
import MenuiPad from "@/shared/test";
import { Card } from "react-magic-ui";
// import 'react-magic-ui/dist/react-magic-ui.css';

export default function AdminDashboard() {
  const imageURL = "/images/Wallpaper.jpg";
  const { DateTime } = useCombined(false);
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const hourGregorian = DateTime.gregorian.hour;
  const minGregorian = DateTime.gregorian.minute;
  const hourStd = hourGregorian < 10 ? `0${hourGregorian}` : hourGregorian;
  const minStd = minGregorian < 10 ? `0${minGregorian}` : minGregorian;
  const widgets = [];

  useEffect(() => {
    setMounted(true);
  });

  if (!mounted) {
    return (
      <div className="flex items-center justify-center bg-black p-4 font-semibold font-ans min-h-screen">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div
      className="relative h-screen w-full bg-cover bg-center bg-no-repeat p-4 rounded-4xl overflow-auto"
      style={{ backgroundImage: `url(${imageURL})` }}
    >
      <div className="min-h-full w-full flex items-center justify-center p-4">
        <div className="w-full max-w-720 mx-auto px-2 md:px-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-34 items-start">
              <div className="flex flex-row justify-center order-1 sm:order-1 md:order-1 lg:order-3 9xl:order-2">
                <CenterSection
                  DateTime={DateTime}
                  hourStd={hourStd}
                  minStd={minStd}
                />
                {/* <App /> */}
              </div>
              <LeftSection DateTime={DateTime} />
              {/* <RightSection DateTime={DateTime} /> */}
            </div>
          </div>
        </div>
        <PageControl isOpen={isOpen} setIsOpen={setIsOpen} />
        <MenuiPad isOpen={isOpen} onClose={() => setIsOpen(false)} />
        <BottomIndicator />
      </div>
    </div>
  );
  // ======================================================= //

  {
  }
}

const TopBar = () => {
  return (
    <div className="flex flex-row justify- items-ceter">
      <div className="flex flex-row items-centr">
        <IoAdd />
        <IoPower />
      </div>
    </div>
  );
};

const PageControl = ({ isOpen, setIsOpen }) => {
  return (
    <div className="flex flex-col gap-9">
      {" "}
      {/* حذف ml-auto */}
      <button
        className="cursor-pointer active:scale-90"
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          width="16"
          height="15"
          viewBox="0 0 16 15"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8.005 14.82C8.11507 14.82 8.25516 14.78 8.40525 14.71C8.55535 14.63 8.70544 14.55 8.85553 14.46C10.3064 13.52 11.5572 12.54 12.6279 11.5C13.6986 10.46 14.5291 9.4 15.1194 8.3C15.7098 7.2 16 6.1 16 4.98C16 4.24 15.8799 3.56 15.6398 2.96C15.3996 2.35 15.0694 1.83 14.6592 1.38C14.2389 0.94 13.7586 0.6 13.2083 0.36C12.6579 0.12 12.0675 0 11.4371 0C10.6567 0 9.97624 0.2 9.39587 0.59C8.81551 0.98 8.35522 1.5 8.005 2.14C7.66479 1.5 7.2045 0.99 6.62414 0.59C6.04378 0.19 5.36335 0 4.57286 0C3.94246 0 3.35209 0.12 2.80175 0.36C2.25141 0.6 1.77111 0.94 1.35084 1.38C0.930582 1.82 0.600375 2.35 0.360225 2.96C0.120075 3.57 0 4.24 0 4.98C0 6.09 0.290181 7.2 0.88055 8.3C1.47092 9.4 2.30144 10.46 3.37211 11.5C4.44278 12.54 5.70357 13.52 7.15447 14.46C7.29456 14.55 7.44465 14.64 7.60475 14.71C7.75485 14.79 7.89493 14.82 8.005 14.82Z"
            fill="white"
          />
        </svg>
      </button>
      <svg
        width="14"
        height="17"
        viewBox="0 0 14 17"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2.32 16.8812C2.61 16.8812 2.93 16.8212 3.27 16.7012C3.61 16.5812 3.94 16.4012 4.24 16.1412C4.55 15.8912 4.8 15.5512 4.99 15.1412C5.18 14.7312 5.28 14.2312 5.28 13.6512V6.25117C5.28 6.07117 5.3 5.95116 5.34 5.90116C5.38 5.85116 5.48 5.81117 5.64 5.78117L12.09 4.45117C12.27 4.41117 12.39 4.41117 12.45 4.45117C12.51 4.49117 12.54 4.59117 12.54 4.74117L12.59 9.70117C12.59 10.0612 12.42 10.2812 12.09 10.3512L10.91 10.6112C9.29 10.9612 8.48 11.7512 8.48 12.9812C8.48 13.3912 8.58 13.7612 8.79 14.0812C8.99 14.4012 9.27 14.6612 9.63 14.8412C9.98 15.0212 10.39 15.1212 10.84 15.1212C11.14 15.1212 11.45 15.0612 11.79 14.9512C12.13 14.8412 12.45 14.6612 12.75 14.4112C13.05 14.1612 13.3 13.8412 13.49 13.4312C13.68 13.0312 13.78 12.5312 13.78 11.9512V0.951166C13.78 0.551166 13.68 0.271166 13.47 0.131166C13.26 -0.00883366 12.93 -0.0388355 12.48 0.0511645L4.88 1.62116C4.3 1.74116 4.01 2.05116 4.01 2.55116L4.06 11.4912C4.06 11.8312 3.92 12.0312 3.63 12.0812L2.39 12.3412C1.59 12.5112 0.99 12.8012 0.59 13.2112C0.2 13.6212 0 14.1312 0 14.7612C0 15.3912 0.22 15.9012 0.66 16.2912C1.1 16.6912 1.65 16.8912 2.33 16.8912L2.32 16.8812Z"
          fill="white"
          fillOpacity="100"
          style={{ mixBlendMode: "plus-darker" }}
        />
      </svg>
      <svg
        width="18"
        height="15"
        viewBox="0 0 18 15"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14.19 11.22C14.34 11.4 14.53 11.49 14.77 11.5C15 11.5 15.22 11.4 15.42 11.19C16.08 10.49 16.58 9.67001 16.92 8.74001C17.26 7.80001 17.44 6.81 17.44 5.77C17.44 5.07 17.36 4.4 17.2 3.75C17.04 3.1 16.81 2.48001 16.51 1.90001C16.21 1.32001 15.85 0.810006 15.42 0.350006C15.22 0.140006 15.01 0.0300085 14.77 0.0400085C14.54 0.0400085 14.34 0.140013 14.19 0.310013C14.05 0.480013 13.99 0.660001 14.02 0.860001C14.05 1.06 14.15 1.25001 14.31 1.43001C14.82 1.99001 15.21 2.65001 15.48 3.40001C15.75 4.15001 15.89 4.94001 15.89 5.78001C15.89 6.62001 15.75 7.41 15.48 8.16C15.21 8.91 14.82 9.56001 14.31 10.13C14.15 10.31 14.05 10.5 14.02 10.7C13.99 10.9 14.04 11.08 14.19 11.25V11.22ZM11.76 8.92001C11.91 9.10001 12.1 9.19 12.35 9.19C12.59 9.19 12.8 9.09 12.98 8.88C13.32 8.48001 13.58 8.01 13.76 7.47C13.94 6.93 14.04 6.36 14.04 5.77C14.04 5.18 13.95 4.61001 13.76 4.07001C13.58 3.53001 13.32 3.06 12.98 2.66C12.8 2.45 12.59 2.34001 12.35 2.34001C12.11 2.34001 11.91 2.43 11.76 2.61C11.62 2.78 11.57 2.95001 11.6 3.15001C11.63 3.34001 11.72 3.53 11.85 3.72C12.05 3.99 12.2 4.3 12.32 4.66C12.44 5.02 12.49 5.39 12.49 5.77C12.49 6.15 12.43 6.52 12.32 6.88C12.21 7.24001 12.05 7.56001 11.84 7.82001C11.71 8.01001 11.62 8.20002 11.59 8.39001C11.56 8.58001 11.61 8.76001 11.75 8.93001L11.76 8.92001ZM7.13 5.76001C7.13 6.07001 7.21 6.34001 7.37 6.59001C7.53 6.84001 7.73 7.03 7.99 7.16V14.04C7.99 14.28 8.06 14.48 8.2 14.63C8.34 14.78 8.51 14.86 8.73 14.86C8.95 14.86 9.13 14.79 9.27 14.64C9.4 14.49 9.47 14.29 9.47 14.04V7.16C9.72 7.03 9.92 6.84001 10.08 6.59001C10.24 6.34001 10.32 6.06001 10.32 5.76001C10.32 5.46001 10.25 5.20001 10.11 4.96001C9.97 4.72001 9.78 4.53 9.54 4.38C9.3 4.24001 9.03 4.16 8.74 4.16C8.45 4.16 8.18 4.23 7.94 4.38C7.7 4.52 7.51 4.72001 7.37 4.96001C7.23 5.20001 7.16 5.47001 7.16 5.76001H7.13ZM3.39 5.76001C3.39 6.36001 3.48 6.92001 3.67 7.46001C3.85 8.00001 4.11 8.47001 4.45 8.87001C4.63 9.08001 4.84 9.18001 5.08 9.18001C5.32 9.18001 5.52 9.09 5.67 8.91C5.81 8.74 5.86 8.57001 5.83 8.37001C5.8 8.18001 5.71 7.99 5.58 7.8C5.38 7.54 5.22 7.23 5.1 6.86C4.98 6.49 4.93 6.13 4.93 5.75C4.93 5.37 4.99 5.00001 5.1 4.64001C5.22 4.28001 5.37 3.96001 5.57 3.70001C5.71 3.51001 5.79 3.32 5.82 3.13C5.85 2.94 5.8 2.76001 5.66 2.59001C5.51 2.41001 5.32 2.32001 5.07 2.32001C4.83 2.32001 4.62 2.42001 4.44 2.64001C4.1 3.04001 3.84 3.51 3.66 4.05C3.48 4.59 3.38 5.16 3.38 5.75L3.39 5.76001ZM0 5.76001C0 6.80001 0.17 7.79001 0.52 8.73001C0.86 9.67001 1.36 10.49 2.02 11.18C2.22 11.39 2.44 11.5 2.67 11.49C2.9 11.49 3.09 11.39 3.24 11.21C3.38 11.04 3.44 10.86 3.41 10.66C3.38 10.46 3.28 10.27 3.12 10.09C2.61 9.53001 2.22 8.87001 1.95 8.12001C1.68 7.37001 1.54 6.58001 1.54 5.74001C1.54 4.90001 1.68 4.11 1.95 3.36C2.22 2.61 2.61 1.96001 3.12 1.39001C3.28 1.21001 3.38 1.02001 3.41 0.820007C3.44 0.620007 3.39 0.440004 3.24 0.270004C3.09 0.0900043 2.9 0 2.67 0C2.44 0 2.22 0.100013 2.02 0.310013C1.59 0.770013 1.23 1.28 0.93 1.86C0.63 2.44 0.4 3.05001 0.24 3.71001C0.08 4.36001 0 5.04001 0 5.73001V5.76001Z"
          fill="white"
          fillOpacity="100"
          style={{ mixBlendMode: "plus-darker" }}
        />
      </svg>
    </div>
  );
};

const BottomIndicator = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 flex items-center justify-center z-9999 pointer-events-none">
      <div className="pb-[env(safe-area-inset-bottom)]">
        <svg
          width="300"
          height="20"
          viewBox="0 0 400 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            width="315"
            height="5.5"
            rx="2.75"
            transform="matrix(-1 0 0 1 358 7)"
            fill="white"
          />
        </svg>
      </div>
    </div>
  );
};
