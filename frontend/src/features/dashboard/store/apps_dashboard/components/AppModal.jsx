import { motion } from "framer-motion";

function DefaultAppContent({ app }) {
  const Icon = app.icon;

  return (
    <div className="flex h-full items-center justify-center">
      <div className="text-center">
        <div
          className={`mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br ${app.color} shadow-lg`}
        >
          <Icon size={64} className="text-white" strokeWidth={2} />
        </div>
        <h3 className="mb-2 text-2xl font-bold text-gray-800">{app.name}</h3>
        <p className="text-gray-600">این اپلیکیشن در حال توسعه است</p>
      </div>
    </div>
  );
}

export default function AppModal({ app, onClose }) {
  const Icon = app.icon;
  const Content = app.component;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative h-[85vh] w-[90vw] max-w-7xl overflow-hidden rounded-3xl border border-white/20 bg-white/95 shadow-2xl backdrop-blur-2xl"
      >
        {/* هدر اپلیکیشن */}
        <div className="flex items-center justify-between border-b border-gray-200 px-8 py-6">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${app.color} shadow-lg`}
            >
              <Icon size={28} className="text-white" strokeWidth={2} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">{app.name}</h2>
          </div>

          <button
            onClick={onClose}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 transition-colors hover:bg-gray-200"
          >
            <span className="text-2xl text-gray-600">×</span>
          </button>
        </div>

        {/* محتوای اپلیکیشن */}
        <div className="h-[calc(100%-88px)] overflow-y-auto p-8">
          {Content ? <Content /> : <DefaultAppContent app={app} />}
        </div>
      </motion.div>
    </motion.div>
  );
}
