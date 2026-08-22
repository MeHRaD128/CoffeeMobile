import { motion } from "framer-motion";

export default function Dock({ apps, onAppClick }) {
  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="flex items-center gap-4 rounded-3xl border border-white/30 bg-white/30 px-6 py-4 shadow-2xl backdrop-blur-3xl"
    >
      {apps.map((app) => {
        const Icon = app.icon;

        return (
          <motion.div
            key={app.id}
            whileHover={{ scale: 1.2, y: -8 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onAppClick(app)}
            className="cursor-pointer"
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${app.color} shadow-lg`}
            >
              <Icon size={28} className="text-white" strokeWidth={2} />
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
