import { motion } from "framer-motion";

const iconVariants = {
  hidden: { opacity: 0, scale: 0.8, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0 },
};

export default function AppIcon({ app, onClick }) {
  const Icon = app.icon;

  return (
    <motion.div
      variants={iconVariants}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex cursor-pointer flex-col items-center gap-2"
    >
      <div
        className={`flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br ${app.color} shadow-lg transition-shadow hover:shadow-xl`}
      >
        <Icon size={36} className="text-white" strokeWidth={2} />
      </div>
      <span className="text-center text-sm font-medium text-white text-shadow-lg">
        {app.name}
      </span>
    </motion.div>
  );
}
