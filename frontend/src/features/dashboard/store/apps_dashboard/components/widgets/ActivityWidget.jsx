import WidgetShell from "./WidgetShell";

const rings = [
  { label: "حرکت", value: 0.85, color: "#fa114f", radius: 38 },
  { label: "ورزش", value: 0.62, color: "#92e82a", radius: 29 },
  { label: "ایستادن", value: 0.92, color: "#1eeaef", radius: 20 },
];

/* ویجت حلقه‌های فعالیت — مثل ویجت Fitness اپل واچ */
export default function ActivityWidget() {
  return (
    <WidgetShell size="small" className="bg-gray-900/90 text-white">
      <div className="flex h-full items-center justify-between p-4">
        <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
          {rings.map((ring) => {
            const circumference = 2 * Math.PI * ring.radius;
            return (
              <g key={ring.label}>
                <circle
                  cx="50" cy="50" r={ring.radius} fill="none"
                  stroke={ring.color} strokeOpacity="0.2" strokeWidth="7"
                />
                <circle
                  cx="50" cy="50" r={ring.radius} fill="none"
                  stroke={ring.color} strokeWidth="7" strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - ring.value)}
                />
              </g>
            );
          })}
        </svg>

        <div className="space-y-1.5 text-left">
          {rings.map((ring) => (
            <div key={ring.label}>
              <p className="text-[10px] text-white/60">{ring.label}</p>
              <p className="text-xs font-bold" style={{ color: ring.color }}>
                ٪{Math.round(ring.value * 100)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </WidgetShell>
  );
}
