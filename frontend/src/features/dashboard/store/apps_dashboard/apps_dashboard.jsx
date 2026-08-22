"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search } from "lucide-react";

import { apps, dockApps } from "./data/apps";
import StatusBar from "./components/StatusBar";
import AppIcon from "./components/AppIcon";
import Dock from "./components/Dock";
import AppModal from "./components/AppModal";
import WidgetBoard from "./components/WidgetBoard";
import LiquidGlassDockBottom from "@/lib/LiquidGlassDockbottom";
import { LiquidGlass } from "@specy/liquid-glass-react";
import HeadsUpDisplay from "@/shared/heads_up_display";

const gridVariants = {
  visible: {
    transition: { staggerChildren: 0.03 },
  },
};

export default function IPadDashboard() {
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activeApp, setActiveApp] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotif, setshowNotif] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAppClick = (app) => setActiveApp(app);

  const filteredApps = apps.filter((app) =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const glassStyle = {
    depth: 20,
    segments: 86,
    radius: 20,
    tint: null,
    reflectivity: 0.9,
    thickness: 50,
    dispersion: 10,
    roughness: 0.2,
  };

  const showNotifBanner = () => {
    setshowNotif(false);

    setTimeout(() => {
      setshowNotif(true);
    }, 50);
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center bg-black p-4 font-semibold font-ans min-h-screen">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="relative h-screen overflow-hidden bg-black-">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/images/Wallpaper.jpg)" }}
      />

      <HeadsUpDisplay
        show={showNotif}
        title="This App is updating..."
        status="Off"
        autoHide={true}
        duration={2500}
        onHid={() => {
          setshowNotif(false);
        }}
      />
      <StatusBar currentTime={currentTime} />

      <div className="relative flex h-screen flex-col items-center justify-between px-1 pb-0 pt-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-0 w-full max-w-2xl"
        >
          {/* <div className="fixed top-15 w-full max-w-2xl px- z-1">
            <LiquidGlass glassStyle={glassStyle}>
              <div className="flex gap-2 px-3">
                <Search className="text-gray-100" size={20} />
                <input
                  type="text"
                  placeholder="App Library"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg- text-lg outline-none placeholder:text-gray-100"
                />
              </div>
            </LiquidGlass>
          </div> */}
        </motion.div>

        <div className="w-full flex-1 overflow-y-auto py-8">
          {!searchQuery && (
            <div className="mb-12 px-2">
              <WidgetBoard currentTime={currentTime} />
            </div>
          )}

          <motion.div
            className="mx-auto grid max-w-6xl grid-cols-4 gap-8 md:grid-cols-6"
            initial="hidden"
            animate="visible"
            variants={gridVariants}
          >
            <button
              onClick={showNotifBanner}
              className="relative flex flex-col items-center gap-2"
            >
              <MessagesIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Messages
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <CalendarIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Calendar
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <GalleryIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Gallery
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <WeatherIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Weather
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <ClockIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Clock
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <NotesIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Notes
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <RemindersIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Reminders
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <SettingsIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Settings
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <MailIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Mail
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <CalculatorIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Calculator
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              <ContactIcon />
              <span className="text-center text-sm font-medium font-sf text-white text-shadow-lg cursor-pointer">
                Contact
              </span>
            </button>
            <button className="relative flex flex-col items-center gap-2">
              {/* <YourAppIcon /> */}
              <span className="text-center text-sm font-medium font-sf text-gray-800 cursor-pointer">
                {/* Your App */}
              </span>
            </button>

            {filteredApps.map((app) => (
              <AppIcon
                key={app.id}
                app={app}
                onClick={() => handleAppClick(app)}
              />
            ))}
          </motion.div>
        </div>

        {/* <Dock apps={dockApps} onAppClick={handleAppClick} /> */}
        <div className="fixed bottom-3">
          <LiquidGlassDockBottom />
        </div>
      </div>

      <AnimatePresence>
        {activeApp && (
          <AppModal app={activeApp} onClose={() => setActiveApp(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

const MessagesIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M91.4062 0C108.75 0 120 11.25 120 28.5938V91.4062C120 108.75 108.75 120 91.4062 120H28.5938C11.25 120 0 108.75 0 91.4062V28.5938C0 11.25 11.25 0 28.5938 0H91.4062Z"
        fill="url(#paint0_linear_401_4)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M36.3112 88.6949C23.824 82.2213 15.5193 70.7271 15.5193 57.6263C15.5193 37.3982 35.3185 21 59.7421 21C84.1657 21 103.965 37.3982 103.965 57.6263C103.965 77.8545 84.1657 94.2527 59.7421 94.2527C55.634 94.2527 51.6566 93.7887 47.8823 92.9206C46.2744 94.0407 43.4201 95.9279 40.365 97.4718C33.9357 100.721 26.9101 103.002 31.394 98.4135C35.688 94.0197 36.4679 90.7423 36.3112 88.6949Z"
        fill="white"
      />
      <defs>
        <linearGradient
          id="paint0_linear_401_4"
          x1="0"
          y1="0"
          x2="0"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#64FA7E" />
          <stop offset="1" stopColor="#0CBA29" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const CalendarIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_7)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60005 112.4C5.18437 109.984 3.26948 107.115 1.96528 103.958C0.661075 100.8 -0.0067749 97.4163 5.1812e-05 94.0001V26.0001C-0.0067749 22.5838 0.661075 19.1998 1.96528 16.0422C3.26948 12.8847 5.18437 10.0157 7.60005 7.60005C10.0157 5.18437 12.8847 3.26948 16.0422 1.96528C19.1998 0.661075 22.5838 -0.0067749 26.0001 5.1812e-05H94.0001C97.4163 -0.0067749 100.8 0.661075 103.958 1.96528C107.115 3.26948 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120Z"
          fill="white"
        />
        <path
          d="M42.3608 25.6343C42.5117 26.9273 43.7827 27.7564 45.6142 27.7564C47.3056 27.7564 48.5014 26.9048 48.5014 25.6987C48.5014 24.6753 47.7256 24.0825 45.8188 23.6626L43.7934 23.2212C40.9604 22.6177 39.5708 21.1636 39.5708 18.8042C39.5708 15.9067 41.9302 13.9888 45.5171 13.9888C48.9428 13.9888 51.3667 15.896 51.4638 18.6421H48.4043C48.2534 17.3716 47.1118 16.5415 45.539 16.5415C43.912 16.5415 42.8349 17.3286 42.8349 18.5454C42.8349 19.5259 43.5781 20.0972 45.3989 20.4956L47.2734 20.894C50.3974 21.562 51.7441 22.9087 51.7441 25.311C51.7441 28.4136 49.3418 30.3306 45.4419 30.3306C41.7363 30.3306 39.334 28.5103 39.2153 25.6343H42.3608ZM63.6211 26.1616H58.1592L56.9634 29.9321H53.6992L59.0967 14.3872H62.9209L68.3183 29.9321H64.7949L63.6211 26.1616ZM58.8594 23.7271H62.9316L61.0029 17.5435H60.8095L58.8594 23.7271ZM73.0634 29.9321V17.0698H68.3994V14.3872H80.9814V17.0698H76.3174V29.9321H73.0634Z"
          fill="#FF3B30"
        />
        <path
          d="M37.1133 42.3677C46.9263 42.3677 53.8975 49.1118 53.8975 57.4468C53.8975 63.3569 51.2075 67.8276 41.4702 77.8677L26.8457 93.1372V93.2886H55.2993V97.9106H19.647V94.2729L38.9697 73.9653C46.8125 65.7817 48.7446 62.5239 48.7446 57.7124C48.7446 51.688 44.0088 46.9145 37.1133 46.9145C29.8769 46.9145 24.459 51.8774 24.3833 58.5835H19.3818C19.4575 49.2251 26.9976 42.3677 37.1133 42.3677ZM62.0068 70.5562C62.0068 53.3931 69.4707 42.3677 81.8223 42.3677C94.2109 42.3677 101.6 53.355 101.6 70.5181C101.6 87.7944 94.249 98.7817 81.8223 98.7817C69.3955 98.7817 62.0068 87.8325 62.0068 70.5562ZM96.4092 70.5562C96.4092 56.1968 90.9912 46.9517 81.8223 46.9517C72.6914 46.9517 67.2353 56.272 67.2353 70.5181C67.2353 85.0288 72.5771 94.2358 81.8223 94.2358C91.0664 94.2358 96.4092 85.0288 96.4092 70.5562Z"
          fill="black"
        />
      </g>
      <defs>
        <clipPath id="clip0_401_7">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const GalleryIcon = () => (
  <svg
    width="80"
    height="80"
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="cursor-pointer drop-shadow-2xl"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M91.4062 0C108.75 0 120 11.25 120 28.5938V91.4062C120 108.75 108.75 120 91.4062 120H28.5938C11.25 120 0 108.75 0 91.4062V28.5938C0 11.25 11.25 0 28.5938 0H91.4062Z"
      fill="white"
    />
    {/* <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M28.5938 0.5C20.0321 0.5 13.0184 3.27458 8.14653 8.14653L7.96975 7.96975L8.14653 8.14653C3.27458 13.0184 0.5 20.0321 0.5 28.5938V91.4062C0.5 99.9679 3.27458 106.981 8.14652 111.853C13.0184 116.725 20.0321 119.5 28.5938 119.5H91.4062C99.9679 119.5 106.981 116.725 111.853 111.853C116.725 106.981 119.5 99.9679 119.5 91.4062V28.5938C119.5 20.0321 116.725 13.0184 111.853 8.14652C106.981 3.27458 99.9679 0.5 91.4062 0.5H28.5938ZM7.79297 7.79297C12.7734 2.8125 19.9219 0 28.5938 0H91.4062C100.078 0 107.227 2.8125 112.207 7.79298C117.187 12.7734 120 19.9219 120 28.5938V91.4062C120 100.078 117.187 107.227 112.207 112.207C107.227 117.187 100.078 120 91.4062 120H28.5938C19.9219 120 12.7734 117.187 7.79298 112.207C2.8125 107.227 0 100.078 0 91.4062V28.5938C0 19.9219 2.8125 12.7734 7.79297 7.79297Z"
      fill="#A4A4A4"
    /> */}
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M73.4005 23.226C80.0009 16.6255 90.7024 16.6255 97.3029 23.226C103.903 29.8264 103.903 40.5279 97.3029 47.1284L86.4988 57.9324C79.8984 64.5329 69.1969 64.5329 62.5964 57.9324C55.9959 51.332 55.9959 40.6305 62.5964 34.03L73.4005 23.226Z"
      fill="url(#paint0_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M80.7421 43.1377C71.4077 43.1377 63.8406 50.7048 63.8406 60.0393C63.8406 69.3738 71.4077 76.9409 80.7422 76.9409H96.0214C105.356 76.9409 112.923 69.3738 112.923 60.0393C112.923 50.7048 105.356 43.1377 96.0214 43.1377H80.7421Z"
      fill="url(#paint1_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M100.007 43.5264C99.2603 44.8838 98.3148 46.1604 97.1709 47.3134L86.6305 57.9374C80.4585 64.1584 70.6854 64.5461 64.0574 59.135C64.5245 50.1639 71.8994 43.0037 80.9287 43.0037H95.835C97.2753 43.0037 98.6732 43.1851 100.007 43.5264Z"
      fill="url(#paint2_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M73.4499 97.1859C80.0504 103.786 90.7519 103.786 97.3523 97.1859C103.953 90.5854 103.953 79.884 97.3523 73.2835L86.5483 62.4794C79.9478 55.879 69.2463 55.879 62.6459 62.4794C56.0454 69.0799 56.0454 79.7814 62.6459 86.3819L73.4499 97.1859Z"
      fill="url(#paint3_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M64.0793 61.2993C64.7182 70.1194 72.0099 77.0749 80.9287 77.0749H95.835C97.2312 77.0749 98.5879 76.9037 99.8855 76.581C99.1669 75.337 98.2786 74.1647 97.2205 73.0983L86.6802 62.4743C80.4995 56.2446 70.7078 55.8645 64.0793 61.2993Z"
      fill="url(#paint4_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M83.8717 60.1896C78.3185 63.8199 71.1076 63.825 65.5482 60.2219C71.0978 56.5972 78.3086 56.5808 83.8717 60.1896Z"
      fill="#0D5309"
    />
    <path
      opacity="0.8"
      d="M76.9385 80.2859C76.9385 70.9514 69.3713 63.3843 60.0369 63.3843C50.7024 63.3843 43.1353 70.9514 43.1353 80.2859V95.5651C43.1353 104.9 50.7024 112.467 60.0369 112.467C69.3713 112.467 76.9385 104.9 76.9385 95.5651V80.2859Z"
      fill="url(#paint5_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M76.4142 99.6578C75.3127 98.9747 74.2723 98.1523 73.318 97.1905L62.7777 86.5665C56.4961 80.235 56.1969 70.1746 61.8628 63.4822C70.3385 64.3985 76.9384 71.6215 76.9384 80.4129V95.4375C76.9384 96.8942 76.7564 98.3082 76.4142 99.6578Z"
      fill="url(#paint6_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M64.4878 63.9802C65.9107 70.0441 70.5454 74.8544 76.4864 76.4808C75.0651 70.415 70.4272 65.6079 64.4878 63.9802Z"
      fill="#0F4525"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M46.7439 97.2156C40.1435 103.816 29.442 103.816 22.8415 97.2156C16.241 90.6152 16.241 79.9137 22.8415 73.3132L33.6455 62.5092C40.246 55.9087 50.9475 55.9087 57.548 62.5092C64.1485 69.1096 64.1485 79.8111 57.548 86.4116L46.7439 97.2156Z"
      fill="url(#paint7_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M58.2982 63.4736C49.7956 64.352 43.1353 71.6009 43.1353 80.4131V95.4377C43.1353 96.9274 43.3248 98.3721 43.6808 99.7487C44.8189 99.0537 45.893 98.211 46.8758 97.2205L57.4161 86.5965C63.7098 80.2529 63.998 70.1659 58.2982 63.4736Z"
      fill="url(#paint8_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M60.1055 83.0714C57.074 77.8133 57.0704 71.2744 60.0883 66.0117C63.1177 71.2695 63.1255 77.8085 60.1055 83.0714Z"
      fill="#242161"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M39.5259 43.2546C48.8604 43.2546 56.4275 50.8217 56.4275 60.1562C56.4275 69.4907 48.8604 77.0578 39.5259 77.0578H24.2467C14.9122 77.0578 7.34509 69.4907 7.34509 60.1562C7.34509 50.8217 14.9122 43.2546 24.2467 43.2546H39.5259Z"
      fill="url(#paint9_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M20.2739 76.6707C20.9986 75.4043 21.8984 74.2116 22.9733 73.1281L33.5137 62.5041C39.718 56.2505 49.5611 55.8915 56.1905 61.3918C55.5634 70.2236 48.2665 77.1919 39.3394 77.1919H24.4331C22.9979 77.1919 21.6045 77.011 20.2739 76.6707Z"
      fill="url(#paint10_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M55.8211 63.9199C49.7205 65.5021 44.9404 70.4364 43.5481 76.6601C49.6593 75.0821 54.4299 70.1469 55.8211 63.9199Z"
      fill="#501232"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M46.6206 23.2126C40.0202 16.6121 29.3187 16.6121 22.7182 23.2126C16.1177 29.8131 16.1177 40.5145 22.7182 47.115L33.5223 57.9191C40.1227 64.5195 50.8242 64.5195 57.4247 57.919C64.0252 51.3186 64.0252 40.6171 57.4247 34.0166L46.6206 23.2126Z"
      fill="url(#paint11_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M56.1912 58.9322C55.5678 50.1113 48.2613 43.1206 39.3395 43.1206H24.4332C22.938 43.1206 21.4885 43.3161 20.1084 43.6831C20.8402 44.977 21.7541 46.1952 22.85 47.2998L33.3903 57.9238C39.6335 64.2165 49.561 64.5407 56.1912 58.9322Z"
      fill="url(#paint12_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M36.269 60.2539C41.7993 56.6367 48.9745 56.6156 54.5253 60.174C48.9988 63.7855 41.8235 63.8177 36.269 60.2539Z"
      fill="#7F0D07"
    />
    <path
      opacity="0.8"
      d="M77.0578 24.7229C77.0578 15.3884 69.4907 7.82129 60.1562 7.82129C50.8217 7.82129 43.2546 15.3884 43.2546 24.7229V40.0021C43.2546 49.3366 50.8217 56.9037 60.1562 56.9037C69.4907 56.9037 77.0578 49.3366 77.0578 40.0021V24.7229Z"
      fill="url(#paint13_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M76.5398 20.6465C75.3733 21.3502 74.2732 22.2083 73.2684 23.221L62.7281 33.845C56.4774 40.1454 56.1504 50.1381 61.7302 56.8305C70.3114 56.0293 77.0579 48.7438 77.0579 39.8747V24.8501C77.0579 23.3991 76.8781 21.9908 76.5398 20.6465Z"
      fill="url(#paint14_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M64.4319 56.3525C65.7994 50.1198 70.5597 45.1571 76.6618 43.5527C75.2957 49.7915 70.5285 54.7471 64.4319 56.3525Z"
      fill="#598000"
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M43.7387 20.7917C44.8097 21.4645 45.8219 22.2697 46.7524 23.2075L57.2927 33.8315C63.5389 40.1273 63.8699 50.1103 58.3027 56.8026C49.8402 55.8736 43.2546 48.6567 43.2546 39.8748V24.8501C43.2546 23.4515 43.4224 22.0923 43.7387 20.7917Z"
      fill="url(#paint15_linear_401_12)"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M60.0143 37.4128C57.0352 42.6396 57.0347 49.1149 60.0066 54.3436C62.9837 49.117 62.9883 42.6417 60.0143 37.4128Z"
      fill="#A54F00"
    />
    <path
      opacity="0.8"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M55.8062 56.3349C54.4058 50.1905 49.7027 45.3023 43.6797 43.6892C45.0761 49.8449 49.78 54.7239 55.8062 56.3349Z"
      fill="#AA1500"
    />
    <defs>
      <linearGradient
        id="paint0_linear_401_12"
        x1="85.3517"
        y1="11.2747"
        x2="50.6452"
        y2="45.9812"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FBE41F" />
        <stop offset="1" stopColor="#C4DA30" />
      </linearGradient>
      <linearGradient
        id="paint1_linear_401_12"
        x1="63.8406"
        y1="43.1377"
        x2="112.923"
        y2="43.1377"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#73CC81" />
        <stop offset="1" stopColor="#C7DB44" />
      </linearGradient>
      <linearGradient
        id="paint2_linear_401_12"
        x1="83.0113"
        y1="37.108"
        x2="65.2937"
        y2="60.6949"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#A4BC0F" />
        <stop offset="1" stopColor="#5BAA22" />
      </linearGradient>
      <linearGradient
        id="paint3_linear_401_12"
        x1="85.4011"
        y1="109.137"
        x2="50.6947"
        y2="74.4307"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#6AC284" />
        <stop offset="1" stopColor="#6ABBE7" />
      </linearGradient>
      <linearGradient
        id="paint4_linear_401_12"
        x1="112.706"
        y1="67.284"
        x2="92.7511"
        y2="41.1558"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#4BA03A" />
        <stop offset="1" stopColor="#2E8F6D" />
      </linearGradient>
      <linearGradient
        id="paint5_linear_401_12"
        x1="43.1353"
        y1="63.3843"
        x2="43.1353"
        y2="112.466"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#928EC4" />
        <stop offset="1" stopColor="#68B6E3" />
      </linearGradient>
      <linearGradient
        id="paint6_linear_401_12"
        x1="53.2956"
        y1="76.8164"
        x2="79.7316"
        y2="95.7599"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#3E6AAD" />
        <stop offset="1" stopColor="#34808E" />
      </linearGradient>
      <linearGradient
        id="paint7_linear_401_12"
        x1="34.7927"
        y1="109.167"
        x2="69.4992"
        y2="74.4604"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#958DC2" />
        <stop offset="1" stopColor="#CD8CBD" />
      </linearGradient>
      <linearGradient
        id="paint8_linear_401_12"
        x1="48.3075"
        y1="49.5264"
        x2="21.3326"
        y2="68.1228"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#735095" />
        <stop offset="1" stopColor="#5260A6" />
      </linearGradient>
      <linearGradient
        id="paint9_linear_401_12"
        x1="56.4275"
        y1="43.2546"
        x2="7.34509"
        y2="43.2546"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#F56270" />
        <stop offset="1" stopColor="#CE8BBC" />
      </linearGradient>
      <linearGradient
        id="paint10_linear_401_12"
        x1="36.867"
        y1="52.6442"
        x2="23.7389"
        y2="76.439"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#BF3653" />
        <stop offset="1" stopColor="#8D487C" />
      </linearGradient>
      <linearGradient
        id="paint11_linear_401_12"
        x1="34.6694"
        y1="11.2614"
        x2="69.3759"
        y2="45.9678"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#F15F6B" />
        <stop offset="1" stopColor="#F79948" />
      </linearGradient>
      <linearGradient
        id="paint12_linear_401_12"
        x1="71.3915"
        y1="49.8972"
        x2="53.0358"
        y2="21.6919"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#DF1F07" />
        <stop offset="1" stopColor="#C51B1A" />
      </linearGradient>
      <linearGradient
        id="paint13_linear_401_12"
        x1="43.2546"
        y1="7.82129"
        x2="43.2546"
        y2="56.9037"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#FF8600" />
        <stop offset="1" stopColor="#FFE308" />
      </linearGradient>
      <linearGradient
        id="paint14_linear_401_12"
        x1="67.4184"
        y1="4.85207"
        x2="39.0651"
        y2="22.1565"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#EB9C09" />
        <stop offset="1" stopColor="#CDBF05" />
      </linearGradient>
      <linearGradient
        id="paint15_linear_401_12"
        x1="33.761"
        y1="34.7929"
        x2="60.6025"
        y2="52.9931"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#ED4103" />
        <stop offset="1" stopColor="#F77402" />
      </linearGradient>
    </defs>
  </svg>
);

const WeatherIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_44)">
        <path
          d="M26.0001 5.17919e-05H94.0001C97.4163 -0.0067736 100.8 0.661078 103.958 1.96528C107.115 3.26949 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60005 112.4C5.18437 109.984 3.26949 107.115 1.96528 103.958C0.661078 100.8 -0.0067736 97.4163 5.17919e-05 94.0001V26.0001C-0.0067736 22.5838 0.661078 19.1998 1.96528 16.0422C3.26949 12.8847 5.18437 10.0157 7.60005 7.60005C10.0157 5.18437 12.8847 3.26949 16.0422 1.96528C19.1998 0.661078 22.5838 -0.0067736 26.0001 5.17919e-05Z"
          fill="url(#paint0_linear_401_44)"
        />
        <path
          d="M38.5 70C50.3741 70 60 60.3741 60 48.5C60 36.6259 50.3741 27 38.5 27C26.6259 27 17 36.6259 17 48.5C17 60.3741 26.6259 70 38.5 70Z"
          fill="url(#paint1_linear_401_44)"
        />
        <path
          opacity="0.88"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M43 90C39.0606 89.8762 35.2954 88.3479 32.3841 85.6913C29.4728 83.0346 27.6073 79.4246 27.1244 75.513C26.6415 71.6015 27.573 67.6462 29.7508 64.3612C31.9286 61.0763 35.2091 58.6782 39 57.6C39.0944 52.6541 40.9317 47.9004 44.188 44.1765C47.4443 40.4527 51.9107 37.9979 56.7998 37.2448C61.6889 36.4917 66.6869 37.4887 70.9129 40.06C75.1389 42.6313 78.3216 46.6118 79.9 51.3C81.0896 51.1009 82.2937 51.0005 83.5 51C88.6717 51 93.6316 53.0545 97.2885 56.7114C100.946 60.3684 103 65.3283 103 70.5C103 75.6717 100.946 80.6316 97.2885 84.2886C93.6316 87.9456 88.6717 90 83.5 90H43Z"
          fill="white"
        />
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_401_44"
          x1="60.0001"
          y1="5.1792e-05"
          x2="60.0001"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1D6FF2" />
          <stop offset="1" stopColor="#1AC8FC" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_401_44"
          x1="38.5105"
          y1="26.9915"
          x2="38.5105"
          y2="69.9915"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFC700" />
          <stop offset="1" stopColor="#FFEA00" />
        </linearGradient>
        <clipPath id="clip0_401_44">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const ClockIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_49)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M5.17919e-05 94.0001V26.0001C-0.0067736 22.5838 0.661078 19.1998 1.96528 16.0422C3.26949 12.8847 5.18437 10.0157 7.60005 7.60005C10.0157 5.18437 12.8847 3.26949 16.0422 1.96528C19.1998 0.661078 22.5838 -0.0067736 26.0001 5.17919e-05H94.0001C97.4163 -0.0067736 100.8 0.661078 103.958 1.96528C107.115 3.26949 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120H26.0001C19.1054 119.997 12.494 117.257 7.61879 112.381C2.74353 107.506 0.00323174 100.895 5.17919e-05 94.0001Z"
          fill="#202021"
        />
        <path
          d="M60.1 112C88.8188 112 112.1 88.7188 112.1 60C112.1 31.2812 88.8188 8 60.1 8C31.3812 8 8.09998 31.2812 8.09998 60C8.09998 88.7188 31.3812 112 60.1 112Z"
          fill="#F6F5F8"
        />
        <path
          d="M82.0754 29.001H83.6067V19.1367H82.0754L79.4778 20.9824V22.4863L81.9592 20.7158H82.0754V29.001Z"
          fill="black"
        />
        <path
          d="M94.7294 44.001H101.374V42.6953H96.8143V42.5586L98.9061 40.4736C100.697 38.6963 101.217 37.835 101.217 36.7139V36.6934C101.217 35.0664 99.8632 33.8975 98.0243 33.8975C96.0419 33.8975 94.6473 35.1689 94.6405 36.9736L94.6542 36.9873H96.0897L96.0966 36.9668C96.0966 35.8867 96.8348 35.1621 97.9423 35.1621C99.0223 35.1621 99.6854 35.873 99.6854 36.8369V36.8574C99.6854 37.6572 99.3094 38.1631 98.0038 39.5234L94.7294 42.9619V44.001Z"
          fill="black"
        />
        <path
          d="M103.03 65.1855C105.122 65.1855 106.605 63.9688 106.605 62.2734V62.2598C106.605 60.8789 105.635 60.0039 104.185 59.874V59.8398C105.388 59.5869 106.263 58.7666 106.263 57.543V57.5293C106.263 56.0049 104.978 54.9521 103.016 54.9521C101.089 54.9521 99.7761 56.0527 99.6257 57.7139L99.6189 57.7891H101.054L101.061 57.7207C101.157 56.791 101.923 56.21 103.016 56.21C104.131 56.21 104.773 56.7705 104.773 57.7275V57.7412C104.773 58.6572 104.008 59.3203 102.88 59.3203H101.724V60.5098H102.927C104.24 60.5098 105.047 61.1318 105.047 62.2461V62.2598C105.047 63.2305 104.233 63.9072 103.03 63.9072C101.806 63.9072 100.979 63.2783 100.884 62.3828L100.877 62.3145H99.4138L99.4207 62.3965C99.5505 64.0303 100.925 65.1855 103.03 65.1855Z"
          fill="black"
        />
        <path
          d="M97.9539 86.001H99.4304V84.0391H100.791V82.7402H99.4304V76.1367H97.2498C95.8894 78.1807 94.4402 80.5117 93.1414 82.7402V84.0391H97.9539V86.001ZM94.6111 82.7676V82.6719C95.6228 80.9424 96.8259 79.0215 97.8855 77.4287H97.9744V82.7676H94.6111Z"
          fill="black"
        />
        <path
          d="M81.0204 101.24C83.0985 101.24 84.5614 99.8457 84.5614 97.8223V97.8086C84.5614 95.915 83.2352 94.5342 81.3827 94.5342C80.4735 94.5342 79.701 94.917 79.2841 95.5801H79.1678L79.4686 92.4355H84.0009V91.1367H78.2655L77.7733 96.8652H79.0927C79.2089 96.6396 79.3661 96.4482 79.5438 96.291C79.9335 95.9355 80.4462 95.7578 81.0477 95.7578C82.2372 95.7578 83.0985 96.6191 83.0985 97.8359V97.8496C83.0985 99.0869 82.2509 99.9551 81.0341 99.9551C79.954 99.9551 79.1678 99.2646 79.038 98.3965L79.0311 98.3418H77.5956L77.6024 98.4307C77.7391 100.03 79.079 101.24 81.0204 101.24Z"
          fill="black"
        />
        <path
          d="M60.11 107.24C62.1813 107.24 63.6783 105.791 63.6783 103.809V103.795C63.6783 101.908 62.3317 100.514 60.4518 100.514C59.1051 100.514 58.2164 101.218 57.8541 102.011H57.7242C57.7242 101.936 57.7242 101.86 57.7311 101.785C57.8063 99.8164 58.4967 98.1963 60.1578 98.1963C61.0875 98.1963 61.7301 98.6748 62.0035 99.4268L62.0309 99.4951H63.5485L63.5348 99.4131C63.2067 97.9229 61.9078 96.8975 60.1647 96.8975C57.7242 96.8975 56.2682 98.8662 56.2682 102.202V102.216C56.2682 105.846 58.1276 107.24 60.11 107.24ZM58.025 103.809V103.802C58.025 102.612 58.9274 101.751 60.11 101.751C61.3063 101.751 62.1676 102.626 62.1676 103.836V103.85C62.1676 105.032 61.2516 105.955 60.0963 105.955C58.9342 105.955 58.025 105.012 58.025 103.809Z"
          fill="black"
        />
        <path
          d="M36.4064 101.001H38.0128L42.3058 92.4629V91.1367H35.5861V92.4287H40.754V92.5381L36.4064 101.001Z"
          fill="black"
        />
        <path
          d="M22.9595 86.1855C25.1538 86.1855 26.6987 85.0098 26.6987 83.335V83.3213C26.6987 82.0771 25.8032 81.0859 24.5112 80.8057V80.7715C25.6187 80.457 26.3364 79.6299 26.3364 78.584V78.5703C26.3364 77.0596 24.9282 75.9521 22.9595 75.9521C20.9976 75.9521 19.5825 77.0596 19.5825 78.5703V78.584C19.5825 79.6299 20.3071 80.457 21.4146 80.7715V80.8057C20.1226 81.0859 19.2271 82.0771 19.2271 83.3213V83.335C19.2271 85.0098 20.772 86.1855 22.9595 86.1855ZM22.9595 80.2588C21.8589 80.2588 21.1001 79.6162 21.1001 78.7139V78.7002C21.1001 77.7979 21.8589 77.1689 22.9595 77.1689C24.0601 77.1689 24.8188 77.7979 24.8188 78.7002V78.7139C24.8188 79.6162 24.0669 80.2588 22.9595 80.2588ZM22.9595 84.9551C21.7017 84.9551 20.8062 84.2373 20.8062 83.2393V83.2256C20.8062 82.2139 21.6948 81.4824 22.9595 81.4824C24.231 81.4824 25.1196 82.2139 25.1196 83.2256V83.2393C25.1196 84.2373 24.2241 84.9551 22.9595 84.9551Z"
          fill="black"
        />
        <path
          d="M15.8434 54.8975C13.7721 54.8975 12.2682 56.3467 12.2682 58.3291V58.3428C12.2682 60.2295 13.6217 61.624 15.5016 61.624C16.8414 61.624 17.7369 60.9199 18.0924 60.127H18.2291C18.2291 60.2021 18.2223 60.2773 18.2223 60.3525C18.1471 62.3213 17.4498 63.9414 15.7887 63.9414C14.8658 63.9414 14.2233 63.4629 13.943 62.7109L13.9225 62.6426H12.3981L12.4186 62.7246C12.7399 64.2148 14.0387 65.2402 15.7887 65.2402C18.2291 65.2402 19.6852 63.2715 19.6852 59.9287V59.915C19.6852 56.292 17.819 54.8975 15.8434 54.8975ZM15.8365 60.3867C14.6471 60.3867 13.7789 59.5117 13.7789 58.3018V58.2881C13.7789 57.1055 14.7018 56.1826 15.8571 56.1826C17.0192 56.1826 17.9283 57.126 17.9283 58.3291V58.3359C17.9283 59.5254 17.0192 60.3867 15.8365 60.3867Z"
          fill="black"
        />
        <path
          d="M19.4244 45.001H20.9557V35.1367H19.4244L16.8268 36.9824V38.4863L19.3082 36.7158H19.4244V45.001ZM27.2311 45.2402C29.5006 45.2402 30.8746 43.251 30.8746 40.0723V40.0586C30.8746 36.8799 29.5006 34.8975 27.2311 34.8975C24.9547 34.8975 23.5875 36.8799 23.5875 40.0586V40.0723C23.5875 43.251 24.9547 45.2402 27.2311 45.2402ZM27.2311 43.9688C25.9049 43.9688 25.1324 42.4854 25.1324 40.0723V40.0586C25.1324 37.6455 25.9049 36.1758 27.2311 36.1758C28.5504 36.1758 29.3297 37.6455 29.3297 40.0586V40.0723C29.3297 42.4854 28.5504 43.9688 27.2311 43.9688Z"
          fill="black"
        />
        <path
          d="M35.6025 29.001H37.1338V19.1367H35.6025L33.0049 20.9824V22.4863L35.4863 20.7158H35.6025V29.001ZM42.3428 29.001H43.874V19.1367H42.3428L39.7451 20.9824V22.4863L42.2266 20.7158H42.3428V29.001Z"
          fill="black"
        />
        <path
          d="M55.6694 22.001H57.2007V12.1367H55.6694L53.0718 13.9824V15.4863L55.5532 13.7158H55.6694V22.001ZM59.9966 22.001H66.6411V20.6953H62.0815V20.5586L64.1733 18.4736C65.9644 16.6963 66.4839 15.835 66.4839 14.7139V14.6934C66.4839 13.0664 65.1304 11.8975 63.2915 11.8975C61.3091 11.8975 59.9146 13.1689 59.9077 14.9736L59.9214 14.9873H61.3569L61.3638 14.9668C61.3638 13.8867 62.1021 13.1621 63.2095 13.1621C64.2896 13.1621 64.9526 13.873 64.9526 14.8369V14.8574C64.9526 15.6572 64.5767 16.1631 63.271 17.5234L59.9966 20.9619V22.001Z"
          fill="black"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M60.1 59.4999C60.2248 59.4623 60.356 59.4507 60.4854 59.466C60.6148 59.4813 60.7397 59.5231 60.8523 59.5888C60.9649 59.6544 61.0628 59.7426 61.1398 59.8477C61.2168 59.9529 61.2713 60.0728 61.3 60.1999L73.8 104.5C73.8376 104.625 73.8492 104.756 73.8339 104.885C73.8186 105.015 73.7768 105.14 73.7111 105.252C73.6455 105.365 73.5573 105.463 73.4522 105.54C73.347 105.617 73.2271 105.671 73.1 105.7C72.9752 105.738 72.844 105.749 72.7146 105.734C72.5851 105.719 72.4602 105.677 72.3477 105.611C72.2351 105.545 72.1372 105.457 72.0602 105.352C71.9832 105.247 71.9286 105.127 71.9 105L59.4 60.6999C59.3516 60.5755 59.332 60.4417 59.3425 60.3086C59.353 60.1755 59.3934 60.0465 59.4606 59.9311C59.5279 59.8158 59.6203 59.7171 59.731 59.6425C59.8417 59.5678 59.9678 59.5191 60.1 59.4999Z"
          fill="black"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M72 15.5001C72.1279 15.5348 72.2389 15.6148 72.3125 15.7251C72.386 15.8354 72.4171 15.9686 72.4 16.1001L58.7 67.3001C58.6652 67.428 58.5853 67.5391 58.475 67.6126C58.3646 67.6861 58.2314 67.7172 58.0999 67.7001C57.7999 67.7001 57.7 67.4001 57.7 67.1001L71.4 15.9001C71.4017 15.8294 71.4204 15.7601 71.4545 15.6982C71.4887 15.6363 71.5372 15.5835 71.596 15.5442C71.6549 15.505 71.7223 15.4805 71.7926 15.4728C71.8629 15.4651 71.934 15.4745 72 15.5001Z"
          fill="#FE9124"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M29.7 51.8C29.7286 51.6729 29.7832 51.553 29.8602 51.4478C29.9372 51.3427 30.035 51.2545 30.1476 51.1889C30.2602 51.1232 30.3851 51.0814 30.5145 51.0661C30.644 51.0508 30.7752 51.0624 30.9 51.1L59.9 58.9C60.0271 58.9287 60.147 58.9832 60.2521 59.0602C60.3573 59.1372 60.4454 59.2351 60.5111 59.3477C60.5768 59.4603 60.6186 59.5852 60.6338 59.7146C60.6491 59.844 60.6376 59.9752 60.6 60.1C60.5713 60.2271 60.5168 60.347 60.4397 60.4522C60.3627 60.5573 60.2649 60.6455 60.1523 60.7111C60.0397 60.7768 59.9148 60.8186 59.7854 60.8339C59.6559 60.8492 59.5247 60.8376 59.4 60.8L30.4 53C30.1615 52.9133 29.9609 52.7458 29.833 52.5266C29.7051 52.3074 29.6581 52.0503 29.7 51.8Z"
          fill="black"
        />
        <path
          d="M60.1 63C61.7568 63 63.1 61.6569 63.1 60C63.1 58.3431 61.7568 57 60.1 57C58.4431 57 57.1 58.3431 57.1 60C57.1 61.6569 58.4431 63 60.1 63Z"
          fill="black"
        />
      </g>
      <defs>
        <clipPath id="clip0_401_49">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const NotesIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_140)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60005 112.4C5.18437 109.984 3.26948 107.115 1.96528 103.958C0.661075 100.8 -0.0067749 97.4163 5.1812e-05 94.0001V26.0001C-0.0067749 22.5838 0.661075 19.1998 1.96528 16.0422C3.26948 12.8847 5.18437 10.0157 7.60005 7.60005C10.0157 5.18437 12.8847 3.26948 16.0422 1.96528C19.1998 0.661075 22.5838 -0.0067749 26.0001 5.1812e-05H94.0001C97.4163 -0.0067749 100.8 0.661075 103.958 1.96528C107.115 3.26948 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120Z"
          fill="white"
        />
        <mask
          id="mask0_401_140"
          style={{ maskType: "luminance" }}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="121"
          height="120"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60005 112.4C5.18437 109.984 3.26948 107.115 1.96528 103.958C0.661075 100.8 -0.0067749 97.4163 5.1812e-05 94.0001V26.0001C-0.0067749 22.5838 0.661075 19.1998 1.96528 16.0422C3.26948 12.8847 5.18437 10.0157 7.60005 7.60005C10.0157 5.18437 12.8847 3.26948 16.0422 1.96528C19.1998 0.661075 22.5838 -0.0067749 26.0001 5.1812e-05H94.0001C97.4163 -0.0067749 100.8 0.661075 103.958 1.96528C107.115 3.26948 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120Z"
            fill="white"
          />
        </mask>
        <g mask="url(#mask0_401_140)">
          <path
            d="M142.008 -0.0119629H-17.992V29.988H142.008V-0.0119629Z"
            fill="url(#paint0_linear_401_140)"
          />
        </g>
        <mask
          id="mask1_401_140"
          style={{ maskType: "luminance" }}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="121"
          height="120"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60005 112.4C5.18437 109.984 3.26948 107.115 1.96528 103.958C0.661075 100.8 -0.0067749 97.4163 5.1812e-05 94.0001V26.0001C-0.0067749 22.5838 0.661075 19.1998 1.96528 16.0422C3.26948 12.8847 5.18437 10.0157 7.60005 7.60005C10.0157 5.18437 12.8847 3.26948 16.0422 1.96528C19.1998 0.661075 22.5838 -0.0067749 26.0001 5.1812e-05H94.0001C97.4163 -0.0067749 100.8 0.661075 103.958 1.96528C107.115 3.26948 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120Z"
            fill="white"
          />
        </mask>
        <g mask="url(#mask1_401_140)">
          <mask
            id="mask2_401_140"
            style={{ maskType: "luminance" }}
            maskUnits="userSpaceOnUse"
            x="0"
            y="-1"
            width="121"
            height="121"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M120.008 82.6199C120.008 84.0465 120.008 85.4731 120 86.9017C119.994 88.103 119.979 89.3042 119.946 90.5054C119.913 93.1341 119.679 95.7564 119.247 98.3495C118.799 100.948 117.96 103.463 116.76 105.811C115.55 108.161 113.975 110.305 112.095 112.162C110.207 114.027 108.038 115.585 105.668 116.777C103.288 117.965 100.746 118.793 98.1241 119.235C95.4993 119.662 92.8463 119.893 90.1872 119.926C85.0968 119.988 83.6537 119.988 82.2107 119.988H37.8082C32.2618 119.971 31.0467 119.959 29.8316 119.926C27.1725 119.893 24.5195 119.662 21.8948 119.235C19.2726 118.793 16.7305 117.965 14.3511 116.777C9.58738 114.385 5.70342 110.547 3.25629 105.811C2.05824 103.463 1.21999 100.947 0.769632 98.3495C0.33838 95.7563 0.105558 93.134 0.0731918 90.5054C0.0397318 89.3042 0.0250918 88.103 0.0188218 86.9017C0.00836182 85.4731 0.00836182 84.0465 0.00836182 82.6199V37.3559C0.00836182 35.9294 0.00836182 34.5007 0.0188218 33.0762C0.0250918 31.873 0.0397318 30.6717 0.0731918 29.4705C0.105558 26.8412 0.33838 24.2182 0.769632 21.6244C1.22 19.0273 2.05825 16.5127 3.25629 14.1648C5.70342 9.42932 9.58738 5.59047 14.3511 3.19881C16.7305 2.01141 19.2726 1.18299 21.8948 0.740527C24.5195 0.313453 27.1725 0.0826499 29.8316 0.0500371C34.922 -0.0119629 36.3651 -0.0119629 37.8082 -0.0119629H81.0269L65.6322 -0.00576289L82.2107 -0.0119629C87.7549 0.00457711 88.97 0.0170371 90.1872 0.0500371C92.8463 0.0826665 95.4993 0.313486 98.1241 0.740577C100.746 1.18304 103.288 2.01144 105.668 3.19884C108.039 4.39062 110.207 5.94786 112.095 7.8135C113.976 9.67064 115.551 11.8144 116.76 14.1649C117.96 16.5119 118.799 19.0268 119.247 21.6244C119.679 24.2182 119.913 26.8412 119.946 29.4706C119.979 30.6718 119.994 31.873 120 33.0763C120.008 34.5008 120.008 35.9294 120.008 37.356V82.6199Z"
              fill="white"
            />
          </mask>
          <g mask="url(#mask2_401_140)">
            <path
              d="M120.008 58.988H0.00799561V60.988H120.008V58.988Z"
              fill="#C7C7CC"
            />
          </g>
          <mask
            id="mask3_401_140"
            style={{ maskType: "luminance" }}
            maskUnits="userSpaceOnUse"
            x="0"
            y="-1"
            width="121"
            height="121"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M120.008 82.6199C120.008 84.0465 120.008 85.4731 120 86.9017C119.994 88.103 119.979 89.3042 119.946 90.5054C119.913 93.1341 119.679 95.7564 119.247 98.3495C118.799 100.948 117.96 103.463 116.76 105.811C115.55 108.161 113.975 110.305 112.095 112.162C110.207 114.027 108.038 115.585 105.668 116.777C103.288 117.965 100.746 118.793 98.1241 119.235C95.4993 119.662 92.8463 119.893 90.1872 119.926C85.0968 119.988 83.6537 119.988 82.2107 119.988H37.8082C32.2618 119.971 31.0467 119.959 29.8316 119.926C27.1725 119.893 24.5195 119.662 21.8948 119.235C19.2726 118.793 16.7305 117.965 14.3511 116.777C9.58738 114.385 5.70342 110.547 3.25629 105.811C2.05824 103.463 1.21999 100.947 0.769632 98.3495C0.33838 95.7563 0.105558 93.134 0.0731918 90.5054C0.0397318 89.3042 0.0250918 88.103 0.0188218 86.9017C0.00836182 85.4731 0.00836182 84.0465 0.00836182 82.6199V37.3559C0.00836182 35.9294 0.00836182 34.5007 0.0188218 33.0762C0.0250918 31.873 0.0397318 30.6717 0.0731918 29.4705C0.105558 26.8412 0.33838 24.2182 0.769632 21.6244C1.22 19.0273 2.05825 16.5127 3.25629 14.1648C5.70342 9.42932 9.58738 5.59047 14.3511 3.19881C16.7305 2.01141 19.2726 1.18299 21.8948 0.740527C24.5195 0.313453 27.1725 0.0826499 29.8316 0.0500371C34.922 -0.0119629 36.3651 -0.0119629 37.8082 -0.0119629H81.0269L65.6322 -0.00576289L82.2107 -0.0119629C87.7549 0.00457711 88.97 0.0170371 90.1872 0.0500371C92.8463 0.0826665 95.4993 0.313486 98.1241 0.740577C100.746 1.18304 103.288 2.01144 105.668 3.19884C108.039 4.39062 110.207 5.94786 112.095 7.8135C113.976 9.67064 115.551 11.8144 116.76 14.1649C117.96 16.5119 118.799 19.0268 119.247 21.6244C119.679 24.2182 119.913 26.8412 119.946 29.4706C119.979 30.6718 119.994 31.873 120 33.0763C120.008 34.5008 120.008 35.9294 120.008 37.356V82.6199Z"
              fill="white"
            />
          </mask>
          <g mask="url(#mask3_401_140)">
            <path
              d="M120.008 88.988H0.00799561V90.988H120.008V88.988Z"
              fill="#C7C7CC"
            />
          </g>
          <path
            d="M7.50001 38.288C8.49412 38.288 9.30001 37.4821 9.30001 36.488C9.30001 35.4939 8.49412 34.688 7.50001 34.688C6.5059 34.688 5.70001 35.4939 5.70001 36.488C5.70001 37.4821 6.5059 38.288 7.50001 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M14.5 38.288C15.4941 38.288 16.3 37.4821 16.3 36.488C16.3 35.4939 15.4941 34.688 14.5 34.688C13.5059 34.688 12.7 35.4939 12.7 36.488C12.7 37.4821 13.5059 38.288 14.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M21.5 38.288C22.4941 38.288 23.3 37.4821 23.3 36.488C23.3 35.4939 22.4941 34.688 21.5 34.688C20.5059 34.688 19.7 35.4939 19.7 36.488C19.7 37.4821 20.5059 38.288 21.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M0.500012 38.288C1.49412 38.288 2.30001 37.4821 2.30001 36.488C2.30001 35.4939 1.49412 34.688 0.500012 34.688C-0.4941 34.688 -1.29999 35.4939 -1.29999 36.488C-1.29999 37.4821 -0.4941 38.288 0.500012 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M35.5 38.288C36.4941 38.288 37.3 37.4821 37.3 36.488C37.3 35.4939 36.4941 34.688 35.5 34.688C34.5059 34.688 33.7 35.4939 33.7 36.488C33.7 37.4821 34.5059 38.288 35.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M42.5 38.288C43.4941 38.288 44.3 37.4821 44.3 36.488C44.3 35.4939 43.4941 34.688 42.5 34.688C41.5059 34.688 40.7 35.4939 40.7 36.488C40.7 37.4821 41.5059 38.288 42.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M49.5 38.288C50.4941 38.288 51.3 37.4821 51.3 36.488C51.3 35.4939 50.4941 34.688 49.5 34.688C48.5059 34.688 47.7 35.4939 47.7 36.488C47.7 37.4821 48.5059 38.288 49.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M28.5 38.288C29.4941 38.288 30.3 37.4821 30.3 36.488C30.3 35.4939 29.4941 34.688 28.5 34.688C27.5059 34.688 26.7 35.4939 26.7 36.488C26.7 37.4821 27.5059 38.288 28.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M63.5 38.288C64.4941 38.288 65.3 37.4821 65.3 36.488C65.3 35.4939 64.4941 34.688 63.5 34.688C62.5059 34.688 61.7 35.4939 61.7 36.488C61.7 37.4821 62.5059 38.288 63.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M70.5 38.288C71.4941 38.288 72.3 37.4821 72.3 36.488C72.3 35.4939 71.4941 34.688 70.5 34.688C69.5059 34.688 68.7 35.4939 68.7 36.488C68.7 37.4821 69.5059 38.288 70.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M77.5 38.288C78.4941 38.288 79.3 37.4821 79.3 36.488C79.3 35.4939 78.4941 34.688 77.5 34.688C76.5059 34.688 75.7 35.4939 75.7 36.488C75.7 37.4821 76.5059 38.288 77.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M56.5 38.288C57.4941 38.288 58.3 37.4821 58.3 36.488C58.3 35.4939 57.4941 34.688 56.5 34.688C55.5059 34.688 54.7 35.4939 54.7 36.488C54.7 37.4821 55.5059 38.288 56.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M91.5 38.288C92.4941 38.288 93.3 37.4821 93.3 36.488C93.3 35.4939 92.4941 34.688 91.5 34.688C90.5059 34.688 89.7 35.4939 89.7 36.488C89.7 37.4821 90.5059 38.288 91.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M98.5 38.288C99.4941 38.288 100.3 37.4821 100.3 36.488C100.3 35.4939 99.4941 34.688 98.5 34.688C97.5059 34.688 96.7 35.4939 96.7 36.488C96.7 37.4821 97.5059 38.288 98.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M105.5 38.288C106.494 38.288 107.3 37.4821 107.3 36.488C107.3 35.4939 106.494 34.688 105.5 34.688C104.506 34.688 103.7 35.4939 103.7 36.488C103.7 37.4821 104.506 38.288 105.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M84.5 38.288C85.4941 38.288 86.3 37.4821 86.3 36.488C86.3 35.4939 85.4941 34.688 84.5 34.688C83.5059 34.688 82.7 35.4939 82.7 36.488C82.7 37.4821 83.5059 38.288 84.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M112.5 38.288C113.494 38.288 114.3 37.4821 114.3 36.488C114.3 35.4939 113.494 34.688 112.5 34.688C111.506 34.688 110.7 35.4939 110.7 36.488C110.7 37.4821 111.506 38.288 112.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M119.5 38.288C120.494 38.288 121.3 37.4821 121.3 36.488C121.3 35.4939 120.494 34.688 119.5 34.688C118.506 34.688 117.7 35.4939 117.7 36.488C117.7 37.4821 118.506 38.288 119.5 38.288Z"
            fill="#C7C7CC"
          />
          <path
            d="M120 29.988H0V32.988H120V29.988Z"
            fill="url(#paint1_linear_401_140)"
          />
        </g>
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_401_140"
          x1="61.98"
          y1="-0.0149629"
          x2="61.98"
          y2="29.985"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFDF60" />
          <stop offset="1" stopColor="#FFCD01" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_401_140"
          x1="60"
          y1="29.988"
          x2="60"
          y2="32.988"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopOpacity="0.3" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <clipPath id="clip0_401_140">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const RemindersIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_181)">
        <path
          d="M26.0001 5.17919e-05H94.0001C97.4163 -0.0067736 100.8 0.661078 103.958 1.96528C107.115 3.26949 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60006 112.4C5.18438 109.984 3.26949 107.115 1.96528 103.958C0.66108 100.8 -0.0067723 97.4163 5.17719e-05 94.0001V26.0001C0.0202205 19.1106 2.76597 12.5091 7.63756 7.63756C12.5091 2.76597 19.1106 0.0202205 26.0001 5.17919e-05Z"
          fill="white"
        />
        <path
          d="M21 39C25.9706 39 30 34.9706 30 30C30 25.0294 25.9706 21 21 21C16.0294 21 12 25.0294 12 30C12 34.9706 16.0294 39 21 39Z"
          stroke="#196AFF"
        />
        <path
          d="M21 36C24.3137 36 27 33.3137 27 30C27 26.6863 24.3137 24 21 24C17.6863 24 15 26.6863 15 30C15 33.3137 17.6863 36 21 36Z"
          fill="#196AFF"
        />
        <path
          d="M21 69C25.9706 69 30 64.9706 30 60C30 55.0294 25.9706 51 21 51C16.0294 51 12 55.0294 12 60C12 64.9706 16.0294 69 21 69Z"
          stroke="#F22D22"
        />
        <path
          d="M21 66C24.3137 66 27 63.3137 27 60C27 56.6863 24.3137 54 21 54C17.6863 54 15 56.6863 15 60C15 63.3137 17.6863 66 21 66Z"
          fill="#F22D22"
        />
        <path
          d="M21 99C25.9706 99 30 94.9706 30 90C30 85.0294 25.9706 81 21 81C16.0294 81 12 85.0294 12 90C12 94.9706 16.0294 99 21 99Z"
          stroke="#FF9500"
        />
        <path
          d="M21 96C24.3137 96 27 93.3137 27 90C27 86.6863 24.3137 84 21 84C17.6863 84 15 86.6863 15 90C15 93.3137 17.6863 96 21 96Z"
          fill="#FF9500"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M44 29H104C104.133 28.992 104.267 29.0123 104.392 29.0597C104.517 29.1071 104.63 29.1805 104.725 29.275C104.82 29.3695 104.893 29.483 104.94 29.608C104.988 29.733 105.008 29.8666 105 30C105.008 30.1334 104.988 30.267 104.94 30.392C104.893 30.517 104.82 30.6305 104.725 30.725C104.63 30.8195 104.517 30.8929 104.392 30.9403C104.267 30.9877 104.133 31.0081 104 31H44C43.8666 31.0081 43.733 30.9877 43.608 30.9403C43.483 30.8929 43.3695 30.8195 43.275 30.725C43.1805 30.6305 43.1071 30.517 43.0597 30.392C43.0123 30.267 42.992 30.1334 43 30C43.0176 29.7406 43.1287 29.4964 43.3125 29.3125C43.4964 29.1287 43.7406 29.0176 44 29Z"
          fill="#C7C7CC"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M44 59H104C104.133 58.992 104.267 59.0123 104.392 59.0597C104.517 59.1071 104.63 59.1805 104.725 59.275C104.82 59.3695 104.893 59.483 104.94 59.608C104.988 59.733 105.008 59.8666 105 60C105.008 60.1334 104.988 60.267 104.94 60.392C104.893 60.517 104.82 60.6305 104.725 60.725C104.63 60.8195 104.517 60.8929 104.392 60.9403C104.267 60.9877 104.133 61.0081 104 61H44C43.8666 61.0081 43.733 60.9877 43.608 60.9403C43.483 60.8929 43.3695 60.8195 43.275 60.725C43.1805 60.6305 43.1071 60.517 43.0597 60.392C43.0123 60.267 42.992 60.1334 43 60C43.0176 59.7406 43.1287 59.4964 43.3125 59.3125C43.4964 59.1287 43.7406 59.0176 44 59ZM44 89H104C104.133 88.992 104.267 89.0123 104.392 89.0597C104.517 89.1071 104.63 89.1805 104.725 89.275C104.82 89.3695 104.893 89.483 104.94 89.608C104.988 89.733 105.008 89.8666 105 90C105.008 90.1334 104.988 90.267 104.94 90.392C104.893 90.517 104.82 90.6305 104.725 90.725C104.63 90.8195 104.517 90.8929 104.392 90.9403C104.267 90.9877 104.133 91.0081 104 91H44C43.8666 91.0081 43.733 90.9877 43.608 90.9403C43.483 90.8929 43.3695 90.8195 43.275 90.725C43.1805 90.6305 43.1071 90.517 43.0597 90.392C43.0123 90.267 42.992 90.1334 43 90C43.0176 89.7406 43.1287 89.4964 43.3125 89.3125C43.4964 89.1287 43.7406 89.0176 44 89Z"
          fill="#C7C7CC"
        />
      </g>
      <defs>
        <clipPath id="clip0_401_181">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const SettingsIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_256)">
        <path
          d="M26.0001 5.18521e-05H94.0001C97.4163 -0.00677354 100.8 0.661078 103.958 1.96528C107.115 3.26949 109.984 5.18437 112.4 7.60005C114.816 10.0157 116.731 12.8847 118.035 16.0422C119.339 19.1998 120.007 22.5838 120 26.0001V94.0001C120.007 97.4163 119.339 100.8 118.035 103.958C116.731 107.115 114.816 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.958 118.035C100.8 119.339 97.4163 120.007 94.0001 120H26.0001C22.5838 120.007 19.1998 119.339 16.0422 118.035C12.8847 116.731 10.0157 114.816 7.60005 112.4C5.18437 109.984 3.26949 107.115 1.96528 103.958C0.661078 100.8 -0.00677354 97.4163 5.18521e-05 94.0001V26.0001C-0.00677751 22.5838 0.661071 19.1998 1.96527 16.0422C3.26948 12.8847 5.18436 10.0157 7.60005 7.60005C10.0157 5.18436 12.8847 3.26948 16.0422 1.96527C19.1998 0.661071 22.5838 -0.00677751 26.0001 5.18521e-05Z"
          fill="url(#paint0_linear_401_256)"
        />
        <path
          d="M60 112C88.7188 112 112 88.7188 112 60C112 31.2812 88.7188 8 60 8C31.2812 8 8 31.2812 8 60C8 88.7188 31.2812 112 60 112Z"
          fill="#2E2E2F"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M59 32H60.7L61.5 28H62.2L62.5 32.0999C63.0053 32.1173 63.5077 32.1843 64 32.2999L65.2 28.4L65.9 28.5L65.7 32.5999C66.2113 32.6863 66.7135 32.8202 67.2 33L68.8 29.2999L69.4 29.5L68.7 33.5C69.2 33.7 69.7 33.8 70.2 34L72.2 30.5L72.8 30.7999L71.7 34.7C72.2 34.9 72.6 35.2 73.1 35.4L75.5 32.0999L76.1 32.4L74.5 36.2C74.9 36.5 75.4 36.7999 75.8 37.0999L78.6 34.0999L79.1 34.5L77.1 38.0999C77.5 38.3999 77.9 38.7999 78.3 39.0999L81.4 36.5L81.9 37L79.5 40.2999L80.6 41.4L84 39.2L84.4 39.7L81.7 42.7L82.6 43.9L86.2 42.0999L86.6 42.7L83.5 45.4C83.8 45.8 84 46.3 84.3 46.7L88.1 45.2999L88.4 45.9L85 48.2L85.6 49.7L89.5 48.7999L89.7 49.4L86.2 51.2C86.4 51.7 86.5 52.2 86.7 52.7L90.7 52.2L90.9 52.9L87.1 54.2999C87.2 54.7999 87.3 55.3 87.4 55.9H91.5L91.6 56.5999L87.7 57.5999C87.7 58.0999 87.8 58.7 87.8 59.2L91.8 59.7V60.4L87.8 60.9C87.8165 61.402 87.783 61.9045 87.7 62.4L91.6 63.2999L91.5 64L87.5 64.0999L87.2 65.5999L91 67L90.9 67.5999L86.9 67.1999C86.8 67.6999 86.6 68.1999 86.5 68.6999L90.1 70.5L89.9 71.0999L85.9 70.1999L85.3 71.6999L88.7 74L88.4 74.5999L84.5 73.3C84.3 73.7 84 74.1999 83.8 74.5999L86.9 77.1999L86.5 77.8L82.9 76C82.5985 76.4569 82.2643 76.8914 81.9 77.3L84.7 80.1999L84.3 80.6999L80.9 78.5C80.585 78.9149 80.215 79.285 79.8 79.5999L82.2 82.9L81.7 83.4L78.5 80.8C78.1251 81.1624 77.7241 81.4966 77.3 81.8L79.3 85.3L78.8 85.6999L76 82.8C75.6 83.1 75.1 83.3999 74.7 83.6999L76.3 87.5L75.7 87.8L73.2 84.5999C72.7542 84.8729 72.2858 85.1071 71.8 85.3L73 89.1999L72.4 89.5L70.3 86C69.816 86.2113 69.314 86.3786 68.8 86.5L69.5 90.5L68.9 90.6999L67.2 87C66.7 87.0999 66.2 87.3 65.7 87.4L65.9 91.5L65.2 91.5999L64 87.6999C63.5 87.7999 63 87.8 62.4 87.9L62.2 92H61.5L60.7 88H59L58.3 92H57.9L57.6 87.9C57.0621 87.8766 56.5271 87.8097 56 87.6999L54.8 91.5999L54.1 91.5L54.3 87.4C53.7886 87.3136 53.2864 87.1797 52.8 87L51.2 90.6999L50.6 90.5L51.3 86.5C50.8 86.2999 50.3 86.2 49.8 86L47.7 89.5L47.1 89.1999L48.2 85.3C47.7 85.1 47.3 84.7999 46.8 84.5999L44.4 87.9L43.8 87.5999L45.4 83.8C45 83.5 44.5 83.2 44.1 82.9L41.3 85.9L40.8 85.5L42.8 81.9C42.4 81.6 42 81.2 41.6 80.9L38.5 83.5L38 83L40.4 79.6999C40.0588 79.3087 39.6913 78.9412 39.3 78.5999L35.9 80.9L35.5 80.4L38.3 77.4C37.9427 76.9856 37.6089 76.5516 37.3 76.0999L33.7 77.9L33.3 77.3L36.4 74.6999C36.1 74.2999 35.9 73.8 35.6 73.3L31.8 74.6999L31.5 74.0999L34.9 71.8L34.3 70.3L30.4 71.1999L30.2 70.5999L33.8 68.6999C33.6 68.1999 33.5 67.6999 33.3 67.1999L29.3 67.6999L29.1 67L32.9 65.5999C32.8 65.0999 32.7 64.5999 32.6 64H28.6L28.5 63.2999L32.4 62.2999C32.4 61.7999 32.3 61.2999 32.3 60.7L28.3 60.2V59.5L32.3 59C32.2834 58.4647 32.3169 57.929 32.4 57.4L28.5 56.5L28.6 55.7999L32.6 55.7L32.9 54.2L29.1 52.7999L29.3 52.2L33.3 52.5999C33.4 52.0999 33.6 51.5999 33.7 51.0999L30.1 49.2999L30.3 48.7L34.2 49.5999L34.8 48.0999L31.4 45.9L31.7 45.2999L35.5 46.5999C35.8 46.0999 36 45.7 36.3 45.2L33.2 42.5999L33.6 42L37.2 43.7999C37.5 43.4 37.8 42.9 38.1 42.5L35.3 39.5L35.7 39L39.1 41.2C39.439 40.7755 39.8065 40.3746 40.2 40L37.8 36.7L38.3 36.2L41.4 38.7999C41.7748 38.4375 42.1759 38.1033 42.6 37.7999L40.6 34.2999L41.1 33.9L43.9 36.7999C44.3 36.4999 44.8 36.2 45.2 35.9L43.6 32.2L44.2 31.9L46.7 35.0999C47.1458 34.827 47.6142 34.5928 48.1 34.4L47 30.5L47.6 30.2L49.7 33.7C50.184 33.4886 50.686 33.3213 51.2 33.2L50.5 29.2L51.1 29L52.8 32.7C53.3 32.6 53.8 32.3999 54.3 32.2999L54.1 28.2L54.8 28.1L56 32C56.5 31.9 57 31.8999 57.6 31.7999L57.8 27.7H58.5L59 32ZM60 37.4C55.5499 37.4 51.1998 38.7196 47.4997 41.1919C43.7996 43.6642 40.9157 47.1782 39.2127 51.2896C37.5097 55.4009 37.0642 59.9249 37.9323 64.2895C38.8005 68.6541 40.9434 72.6632 44.0901 75.8099C47.2368 78.9565 51.2459 81.0994 55.6105 81.9676C59.975 82.8358 64.499 82.3902 68.6104 80.6872C72.7217 78.9843 76.2357 76.1004 78.7081 72.4003C81.1804 68.7002 82.5 64.35 82.5 59.9C82.491 53.9353 80.1176 48.2176 75.9 44C71.6824 39.7823 65.9646 37.4089 60 37.4Z"
          fill="url(#paint1_linear_401_256)"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M58.5 18H60.9L62 12H63L63.4 18.1C64.2 18.2 65 18.3 65.7 18.4L67.5 12.5L68.5 12.7L68.2 18.9C69 19.1 69.7 19.2 70.4 19.4L72.9 13.7L73.9 14L72.9 20.2C73.6159 20.4227 74.3173 20.6899 75 21L78.2 15.5L79.1 15.9L77.4 22C78.1 22.3 78.8 22.7 79.4 23L83.2 17.9L84.1 18.4L81.6 24.3C82.2562 24.6989 82.8904 25.1329 83.5 25.6L87.9 20.9L88.7 21.5L85.5 27.1C86.1 27.6 86.7 28.1 87.2 28.6L92.1 24.5L92.8 25.2L89 30.4C89.5 30.9 90 31.5 90.5 32L95.9 28.5L96.5 29.2999L92.1 34.0999C92.5659 34.6758 92.9998 35.2767 93.4 35.9L99.2 33L99.8 33.7999L94.9 38.0999C95.3038 38.711 95.6711 39.3455 96 40L102.2 37.7999L102.7 38.7L97.3 42.4C97.6 43.1 97.9 43.7 98.2 44.4L104.6 42.9L104.9 43.7999L99.1 46.7999L99.7 48.9L106.2 48.2L106.4 49.2L100.3 51.5C100.4 52.2 100.6 52.8999 100.7 53.5999H107.3L107.4 54.5999L101 56.2C101.085 56.9635 101.119 57.7319 101.1 58.5L107.6 59.2999V60.2999L101.1 61.0999C101.1 61.7999 101 62.5 101 63.2L107.4 64.6999L107.3 65.6999L100.7 65.8C100.615 66.5413 100.482 67.2762 100.3 68L106.4 70.3L106.2 71.3L99.7 70.5999L99.1 72.6999L104.9 75.5999L104.6 76.5L98.3 75.0999C98 75.7999 97.7 76.5 97.4 77.2L102.8 80.8L102.4 81.7L96.3 79.6C95.9933 80.2661 95.625 80.9022 95.2 81.5L100.1 85.7L99.6 86.5L93.8 83.7C93.4 84.2999 92.9 84.9 92.5 85.5L96.9 90.2L96.3 91L90.9 87.5C90.4 88.1 89.9 88.6 89.4 89.2L93.2 94.3L92.5 95L87.6 91C87 91.5 86.5 92 85.9 92.5L89 98L88.2 98.6L83.8 94.1C83.2 94.5 82.6 95 81.9 95.4L84.4 101.1L83.5 101.6L79.7 96.7C79 97.1 78.3 97.4 77.6 97.8L79.4 103.8L78.5 104.2L75.3 98.9C74.6173 99.21 73.9159 99.4772 73.2 99.7L74.3 105.8L73.3 106.1L70.8 100.5C70.1 100.7 69.3 100.9 68.5 101.1L68.8 107.1L67.8 107.3L66 101.6L63.6 101.9L63.2 107.9L62.2 108L61.1 102.1H58.5L57.4 108L56.4 107.9L56 101.9C55.2 101.8 54.4 101.8 53.6 101.7L51.9 107.4L50.9 107.2L51.2 101.3C50.4 101.1 49.6 101 48.8 100.8L46.4 106.2L45.4 105.9L46.3 100.1C45.5185 99.8781 44.7505 99.611 44 99.3L41.1 104.3L40.2 103.9L41.8 98.3C41.0379 97.9939 40.3021 97.626 39.6 97.2L36.1 101.8L35.2 101.3L37.4 96C36.7 95.6 36 95.1 35.3 94.7L31.4 98.9L30.6 98.3L33.4 93.3C32.7 92.8 32.1 92.2999 31.4 91.7L27 95.3L26.3 94.6L29.6 90L27.8 88.2L23.1 91.3L22.4 90.5L26.2 86.3C25.7 85.6 25.2 85 24.7 84.3L19.7 86.8L19.1 86L23.3 82.3C22.8299 81.589 22.396 80.8547 22 80.1L16.7 82L16.3 81.1L20.9 78C20.5243 77.2183 20.1905 76.4171 19.9 75.5999L14.5 76.8L14.2 75.9L19.1 73.4C18.8 72.6 18.6 71.8 18.3 70.9L12.8 71.5L12.6 70.5L17.8 68.5999C17.6 67.7999 17.5 66.8999 17.3 66.0999H11.7L11.6 65.0999L17 63.7C16.9 62.9 16.9 62 16.8 61.2L11.3 60.5V59.5L16.8 58.7999C16.8 57.8999 16.9 57.1 16.9 56.2L11.5 54.9L11.6 53.9L17.2 53.7999C17.3 53 17.5 52.0999 17.6 51.2999L12.4 49.4L12.6 48.4L18.1 49C18.3 48.2 18.6 47.4 18.8 46.5L13.8 44L14.2 43.0999L19.6 44.2999C19.9 43.5 20.3 42.7 20.6 42L15.9 38.9L16.3 38L21.6 39.9C21.996 39.1452 22.4299 38.4109 22.9 37.7L18.6 34.0999L19.1 33.2999L24.2 35.7999C24.7 35.0999 25.2 34.4 25.7 33.7999L21.8 29.6L22.4 28.7999L27.2 31.9C27.8 31.3 28.3 30.7 28.9 30.1L25.5 25.5L26.2 24.8L30.7 28.4C31.3 27.9 32 27.3 32.6 26.8L29.7 21.8L30.5 21.2L34.5 25.4C35.2 24.9 35.9 24.5 36.6 24L34.3 18.6L35.2 18.1L38.8 22.7C39.5 22.3 40.3 22 41 21.6L39.3 16L40.2 15.6L43.2 20.7C43.9505 20.3889 44.7185 20.1218 45.5 19.9L44.5 14L45.5 13.7L47.9 19.1C48.6555 18.8857 49.4237 18.7187 50.2 18.6L49.9 12.6L50.9 12.4L52.7 18.1L55.1 17.8L55.5 11.8L56.5 11.7L58.5 18ZM34.1 86.8C36.8 89.4 41.2 88.3 43.1 85L53.9 66C54.9256 64.1591 55.4472 62.0801 55.4121 59.9731C55.377 57.8661 54.7864 55.8056 53.7 54L42.6 35.2C40.7 32 36.3 30.8999 33.6 33.5999C30.0442 37.0728 27.2278 41.229 25.3202 45.8187C23.4126 50.4084 22.4533 55.3365 22.5 60.3066C22.5468 65.2767 23.5985 70.186 25.592 74.739C27.5855 79.292 30.4796 83.3946 34.1 86.8ZM57.1 51.9C58.2029 53.7261 59.7575 55.2375 61.6141 56.2884C63.4707 57.3393 65.5666 57.8943 67.7 57.9H89.5C93.3 57.9 96.4 54.7 95.5 51C94.2834 46.1389 92.0937 41.5751 89.0631 37.5844C86.0326 33.5937 82.2243 30.2591 77.8685 27.782C73.5126 25.3049 68.6996 23.737 63.7205 23.1728C58.7414 22.6087 53.6996 23.0602 48.9 24.5C45.3 25.6 44 29.9 45.9 33.2L57.1 51.9ZM67.8 62C65.6804 62.0068 63.5988 62.5631 61.7584 63.6148C59.9181 64.6664 58.382 66.1773 57.3 68L46.5 87C46.0266 87.7509 45.7327 88.601 45.6413 89.4841C45.5499 90.3671 45.6634 91.2593 45.973 92.0914C46.2826 92.9234 46.7799 93.6728 47.4263 94.2814C48.0728 94.8899 48.8508 95.3411 49.7 95.6C54.4745 96.9257 59.4663 97.2808 64.3804 96.6443C69.2944 96.0078 74.031 94.3925 78.3101 91.894C82.5893 89.3955 86.3241 86.0645 89.2938 82.0979C92.2635 78.1313 94.4078 73.6095 95.6 68.8C96.5 65.2 93.4 61.9 89.6 61.9L67.8 62ZM59.5 58C59.1044 58 58.7177 58.1172 58.3888 58.337C58.0599 58.5568 57.8036 58.8691 57.6522 59.2346C57.5009 59.6 57.4612 60.0022 57.5384 60.3901C57.6156 60.7781 57.8061 61.1345 58.0858 61.4142C58.3655 61.6939 58.7218 61.8843 59.1098 61.9615C59.4978 62.0387 59.8999 61.9991 60.2654 61.8477C60.6308 61.6963 60.9432 61.44 61.1629 61.1111C61.3827 60.7822 61.5 60.3955 61.5 60C61.4984 59.47 61.2872 58.9622 60.9125 58.5874C60.5378 58.2127 60.0299 58.0015 59.5 58Z"
          fill="url(#paint2_linear_401_256)"
        />
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_401_256"
          x1="60.0001"
          y1="120"
          x2="60.0001"
          y2="5.72205e-05"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#8E8E93" />
          <stop offset="1" stopColor="#E5E5EA" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_401_256"
          x1="60.0609"
          y1="27.964"
          x2="60.0609"
          y2="91.964"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#B4B4B9" />
          <stop offset="1" stopColor="#B4B4B9" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_401_256"
          x1="59.466"
          y1="11.9567"
          x2="59.466"
          y2="107.867"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#DCDCE1" />
          <stop offset="1" stopColor="#98989D" />
        </linearGradient>
        <clipPath id="clip0_401_256">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const MailIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M91.4062 0C108.75 0 120 11.25 120 28.5938V91.4062C120 108.75 108.75 120 91.4062 120H28.5938C11.25 120 0 108.75 0 91.4062V28.5938C0 11.25 11.25 0 28.5938 0H91.4062Z"
        fill="url(#paint0_linear_401_345)"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M67.7106 65.388L98.2791 34.1645L21.7467 34L52.3382 65.3785C56.5749 69.7242 63.4593 69.7304 67.7106 65.388ZM99.7491 35.8745V83.2632L76.504 59.5609L99.7491 35.8745ZM20 36V83.3887L43.245 59.6864L20 36ZM68.2507 68.021L74.5358 61.6372L97.0145 84.9805H59.8818H22.7491L45.2018 61.6372L51.5129 68.021C51.5129 68.021 54.6971 71.1616 59.8818 71.2253C65.0665 71.1616 68.2507 68.021 68.2507 68.021Z"
        fill="white"
      />
      <defs>
        <linearGradient
          id="paint0_linear_401_345"
          x1="0"
          y1="0"
          x2="0"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1D62F0" />
          <stop offset="1" stopColor="#19D5FD" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const CalculatorIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_370)">
        <path
          d="M94 0H26C11.6406 0 0 11.6406 0 26V94C0 108.359 11.6406 120 26 120H94C108.359 120 120 108.359 120 94V26C120 11.6406 108.359 0 94 0Z"
          fill="url(#paint0_linear_401_370)"
        />
        <path
          d="M83 15H37C32.5817 15 29 18.5817 29 23V97C29 101.418 32.5817 105 37 105H83C87.4183 105 91 101.418 91 97V23C91 18.5817 87.4183 15 83 15Z"
          fill="#1C1C1C"
        />
        <path
          d="M81 21H39C36.7909 21 35 22.7909 35 25V38C35 40.2091 36.7909 42 39 42H81C83.2091 42 85 40.2091 85 38V25C85 22.7909 83.2091 21 81 21Z"
          fill="#505050"
        />
        <path
          d="M41 61C44.3137 61 47 58.3137 47 55C47 51.6863 44.3137 49 41 49C37.6863 49 35 51.6863 35 55C35 58.3137 37.6863 61 41 61Z"
          fill="#D4D4D2"
        />
        <path
          d="M60 61C63.3137 61 66 58.3137 66 55C66 51.6863 63.3137 49 60 49C56.6863 49 54 51.6863 54 55C54 58.3137 56.6863 61 60 61Z"
          fill="#D4D4D2"
        />
        <path
          d="M79 61C82.3137 61 85 58.3137 85 55C85 51.6863 82.3137 49 79 49C75.6863 49 73 51.6863 73 55C73 58.3137 75.6863 61 79 61Z"
          fill="#FE9500"
        />
        <path
          d="M41 80C44.3137 80 47 77.3137 47 74C47 70.6863 44.3137 68 41 68C37.6863 68 35 70.6863 35 74C35 77.3137 37.6863 80 41 80Z"
          fill="#D4D4D2"
        />
        <path
          d="M60 80C63.3137 80 66 77.3137 66 74C66 70.6863 63.3137 68 60 68C56.6863 68 54 70.6863 54 74C54 77.3137 56.6863 80 60 80Z"
          fill="#D4D4D2"
        />
        <path
          d="M79 80C82.3137 80 85 77.3137 85 74C85 70.6863 82.3137 68 79 68C75.6863 68 73 70.6863 73 74C73 77.3137 75.6863 80 79 80Z"
          fill="#FE9500"
        />
        <path
          d="M41 99C39.4087 99 37.8826 98.3679 36.7574 97.2426C35.6321 96.1174 35 94.5913 35 93C35 91.4087 35.6321 89.8826 36.7574 88.7574C37.8826 87.6321 39.4087 87 41 87H60C61.5913 87 63.1174 87.6321 64.2426 88.7574C65.3679 89.8826 66 91.4087 66 93C66 94.5913 65.3679 96.1174 64.2426 97.2426C63.1174 98.3679 61.5913 99 60 99H41Z"
          fill="#D4D4D2"
        />
        <path
          d="M79 99C82.3137 99 85 96.3137 85 93C85 89.6863 82.3137 87 79 87C75.6863 87 73 89.6863 73 93C73 96.3137 75.6863 99 79 99Z"
          fill="#FE9500"
        />
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_401_370"
          x1="59.25"
          y1="119.1"
          x2="60.76"
          y2="-0.160001"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#D4D4D2" />
          <stop offset="1" stopColor="#D4D4D2" />
        </linearGradient>
        <clipPath id="clip0_401_370">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const ContactIcon = () => {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="cursor-pointer drop-shadow-2xl"
    >
      <g clipPath="url(#clip0_401_407)">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M93.9996 120H25.9996C22.5833 120.007 19.1993 119.339 16.0417 118.035C12.8842 116.731 10.0152 114.816 7.59956 112.4C5.18388 109.984 3.269 107.115 1.96479 103.958C0.660587 100.8 -0.00726318 97.4163 -0.000436469 94.0001V26.0001C-0.00726318 22.5838 0.660587 19.1998 1.96479 16.0422C3.269 12.8847 5.18388 10.0157 7.59956 7.60005C10.0152 5.18437 12.8842 3.26948 16.0417 1.96528C19.1993 0.661075 22.5833 -0.0067749 25.9996 5.1812e-05H93.9996C97.4158 -0.0067749 100.8 0.661075 103.957 1.96528C107.115 3.26948 109.984 5.18437 112.4 7.60005C114.815 10.0157 116.73 12.8847 118.034 16.0422C119.339 19.1998 120.006 22.5838 120 26.0001V94.0001C120.006 97.4163 119.339 100.8 118.034 103.958C116.73 107.115 114.815 109.984 112.4 112.4C109.984 114.816 107.115 116.731 103.957 118.035C100.8 119.339 97.4158 120.007 93.9996 120Z"
          fill="#D8D6CC"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M119.997 92.8745V93.9945C120.007 97.5242 119.295 101.019 117.905 104.263C116.516 107.508 114.478 110.435 111.917 112.864C110.692 114.035 109.352 115.081 107.917 115.984V92.8745H119.997Z"
          fill="#4CD964"
        />
        <path d="M120 62.873H107.914V92.873H120V62.873Z" fill="#FF9500" />
        <path d="M120 32.873H107.914V62.873H120V32.873Z" fill="#5AC8FA" />
        <path
          d="M120 32.873H107.914V42.873H120V32.873Z"
          fill="url(#paint0_linear_401_407)"
        />
        <path
          d="M120.001 62.874H107.915V72.874H120.001V62.874Z"
          fill="url(#paint1_linear_401_407)"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M107.914 92.8745V100.875H119.058C119.676 98.6351 119.993 96.3231 120 93.9999V92.8745H107.914Z"
          fill="url(#paint2_linear_401_407)"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M120 25.9999C120.007 21.6164 118.902 17.3027 116.788 13.4624C114.674 9.62204 111.621 6.3806 107.914 4.04126V32.8732H120L120 25.9999Z"
          fill="#C4C2BA"
        />
        <path
          d="M56.1842 99.9975C63.6065 100.005 70.8642 97.811 77.0392 93.6929C83.2142 89.5749 88.0291 83.7178 90.8746 76.8628C93.7202 70.0077 94.4687 62.4627 93.0253 55.1821C91.5819 47.9016 88.0116 41.2128 82.766 35.9618C77.5203 30.7109 70.8351 27.1337 63.5561 25.683C56.2771 24.2322 48.7313 24.973 41.8733 27.8116C35.0154 30.6502 29.1534 35.4591 25.0291 41.6299C20.9048 47.8008 18.7034 55.0562 18.7034 62.4784C18.7396 72.4114 22.6989 81.9277 29.719 88.9549C36.7391 95.9822 46.2514 99.9512 56.1842 99.9975ZM56.1842 75.023C43.4102 75.023 33.887 80.951 30.8656 86.0378C26.2783 81.1036 23.2316 74.9374 22.0994 68.2961C20.9673 61.6548 21.799 54.8274 24.4924 48.6521C27.1858 42.4768 31.6237 37.2223 37.2614 33.5337C42.899 29.8451 49.491 27.8829 56.2282 27.888C62.9653 27.8931 69.5543 29.8652 75.1864 33.5623C80.8185 37.2595 85.2485 42.5206 87.9326 48.7C90.6167 54.8793 91.438 61.708 90.2958 68.3476C89.1537 74.9872 86.0976 81.1488 81.5029 86.076C78.4815 80.9511 68.9966 75.023 56.1842 75.023ZM56.1842 68.4065C63.5274 68.4065 69.1495 62.1724 69.1495 54.026C69.1495 46.3769 63.4127 39.9516 56.1842 39.9516C48.994 39.9516 43.2189 46.3769 43.2572 54.026C43.2572 62.1724 48.8793 68.3682 56.1842 68.4065Z"
          fill="#A9A29A"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M107.917 115.957C110.174 114.532 112.198 112.769 113.917 110.729V9.27099C112.198 7.23086 110.174 5.46776 107.917 4.0437V115.957Z"
          fill="url(#paint3_linear_401_407)"
        />
      </g>
      <defs>
        <linearGradient
          id="paint0_linear_401_407"
          x1="113.957"
          y1="32.807"
          x2="113.957"
          y2="42.245"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopOpacity="0.3" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="paint1_linear_401_407"
          x1="113.958"
          y1="62.639"
          x2="113.958"
          y2="72.831"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopOpacity="0.2" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="paint2_linear_401_407"
          x1="113.957"
          y1="92.8749"
          x2="113.957"
          y2="100.46"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopOpacity="0.2" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="paint3_linear_401_407"
          x1="107.918"
          y1="60.0001"
          x2="113.918"
          y2="60.0001"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopOpacity="0.2" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <clipPath id="clip0_401_407">
          <rect width="120" height="120" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};
