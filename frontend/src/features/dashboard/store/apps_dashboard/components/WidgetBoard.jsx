import { motion } from "framer-motion";

import ClockWidget from "./widgets/ClockWidget";
import WeatherWidget from "./widgets/WeatherWidget";
import CalendarWidget from "./widgets/CalendarWidget";
import BatteryWidget from "./widgets/BatteryWidget";
import ActivityWidget from "./widgets/ActivityWidget";
import MusicWidget from "./widgets/MusicWidget";
import StocksWidget from "./widgets/StocksWidget";
import RemindersWidget from "./widgets/RemindersWidget";

const boardVariants = {
  visible: {
    transition: { staggerChildren: 0.05 },
  },
};

/**
 * بورد ویجت‌های iPadOS — بالای شبکه اپلیکیشن‌ها در صفحه اصلی
 * چیدمان شبکه‌ای: هر ستون = یک واحد، ویجت متوسط ۲ ستون می‌گیرد
 */
export default function WidgetBoard({ currentTime }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={boardVariants}
      className="mx-auto grid w-full max-w-6xl auto-rows-[10.5rem] grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6"
    >
      {/* ردیف اول */}
      <ClockWidget currentTime={currentTime} />
      <WeatherWidget />
      <CalendarWidget currentTime={currentTime} />
      <ActivityWidget />
      <RemindersWidget />

      {/* ردیف دوم */}
      <MusicWidget />
      <StocksWidget />
      <BatteryWidget />
      <ClockEmptySlot />
    </motion.div>
  );
}

/* جای خالی برای ویجت بعدی — حس «افزودن ویجت» در iPadOS */
function ClockEmptySlot() {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.8 },
        visible: { opacity: 1, scale: 1 },
      }}
      className="col-span-1 flex items-center justify-center rounded-[1.75rem] border-2 border-dashed border-white/50 text-3xl font-light text-gray-500/60 transition-colors hover:border-white/80 hover:text-gray-600"
    >
      +
    </motion.div>
  );
}
