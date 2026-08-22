import { motion } from "framer-motion";

const sizeClasses = {
  small: "col-span-1",
  medium: "col-span-2",
  large: "col-span-2 row-span-2",
};

/**
 * پوسته مشترک تمام ویجت‌ها — استایل شیشه‌ای iPadOS
 * سایزها مطابق استاندارد اپل: small (۲×۲)، medium (۴×۲)، large (۴×۴)
 */
export default function WidgetShell({ size = "small", className = "", children }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.8, y: 20 },
        visible: { opacity: 1, scale: 1, y: 0 },
      }}
      whileHover={{ scale: 1.03 }}
      className={`relative overflow-hidden rounded-[1.75rem] border border-white/40 shadow-lg backdrop-blur-2xl transition-shadow hover:shadow-xl ${sizeClasses[size]} ${className}`}
    >
      {children}
    </motion.div>
  );
}
