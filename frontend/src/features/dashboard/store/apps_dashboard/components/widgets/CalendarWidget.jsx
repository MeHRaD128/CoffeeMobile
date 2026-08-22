import WidgetShell from "./WidgetShell";

const events = [
  { title: "جلسه تیم فروش", time: "۱۰:۳۰", color: "bg-red-500" },
  { title: "تماس با مشتری", time: "۱۴:۰۰", color: "bg-blue-500" },
];

/* ویجت تقویم شمسی — مثل ویجت Calendar در iPadOS */
export default function CalendarWidget({ currentTime }) {
  const weekday = currentTime.toLocaleDateString("fa-IR", { weekday: "long" });
  const day = currentTime.toLocaleDateString("fa-IR", { day: "numeric" });
  const month = currentTime.toLocaleDateString("fa-IR", { month: "long" });

  return (
    <WidgetShell size="small" className="bg-white/85">
      <div className="flex h-full flex-col p-4">
        <span className="text-xs font-bold text-red-500">{weekday}</span>
        <span className="text-4xl font-bold text-gray-800">{day}</span>
        <span className="text-sm text-gray-500">{month}</span>

        <div className="mt-auto space-y-1.5">
          {events.map((event) => (
            <div key={event.title} className="flex items-center gap-1.5">
              <span className={`h-6 w-1 rounded-full ${event.color}`} />
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-gray-700">
                  {event.title}
                </p>
                <p className="text-[10px] text-gray-400">{event.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </WidgetShell>
  );
}
