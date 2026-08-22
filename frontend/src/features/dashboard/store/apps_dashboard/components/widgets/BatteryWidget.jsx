import { Tablet, Pencil, Keyboard } from "lucide-react";
import WidgetShell from "./WidgetShell";

const devices = [
  { name: "آیپد", level: 100, icon: Tablet, color: "#22c55e" },
  { name: "اپل پنسل", level: 72, icon: Pencil, color: "#f97316" },
  { name: "کیبورد", level: 45, icon: Keyboard, color: "#3b82f6" },
];

function BatteryRing({ device }) {
  const Icon = device.icon;
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - device.level / 100);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative">
        <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
          <circle cx="22" cy="22" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="4" />
          <circle
            cx="22" cy="22" r={radius} fill="none"
            stroke={device.color} strokeWidth="4" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
          />
        </svg>
        <Icon
          size={14}
          className="absolute inset-0 m-auto text-gray-600"
        />
      </div>
      <span className="text-[10px] font-semibold text-gray-700">٪{device.level}</span>
    </div>
  );
}

/* ویجت باتری — مثل ویجت Batteries در iPadOS */
export default function BatteryWidget() {
  return (
    <WidgetShell size="small" className="bg-white/85">
      <div className="flex h-full flex-col p-4">
        <h4 className="text-xs font-bold text-gray-500">باتری دستگاه‌ها</h4>
        <div className="flex flex-1 items-center justify-around">
          {devices.map((device) => (
            <BatteryRing key={device.name} device={device} />
          ))}
        </div>
      </div>
    </WidgetShell>
  );
}
