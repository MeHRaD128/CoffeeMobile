export function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
      <div className="mb-2 flex items-center gap-2">
        <Icon size={18} />
        <span className="text-sm text-white/80">{title}</span>
      </div>
      <h3 className="text-2xl font-bold">{value}</h3>
    </div>
  );
}

export function QuickStatCard({ title, value, color, icon: Icon }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <div
        className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${color}`}
      >
        <Icon className="text-white" size={24} />
      </div>
      <p className="mb-1 text-sm text-gray-500">{title}</p>
      <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
    </div>
  );
}
