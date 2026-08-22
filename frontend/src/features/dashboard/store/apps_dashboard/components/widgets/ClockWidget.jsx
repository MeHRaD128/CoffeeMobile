import WidgetShell from "./WidgetShell";

/* ویجت ساعت آنالوگ — مثل ویجت Clock در iPadOS */
export default function ClockWidget({ currentTime }) {
  const hours = currentTime.getHours() % 12;
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();

  const hourAngle = hours * 30 + minutes * 0.5;
  const minuteAngle = minutes * 6 + seconds * 0.1;
  const secondAngle = seconds * 6;

  return (
    <WidgetShell size="small" className="bg-gray-900/90 text-white">
      <div className="flex h-full flex-col items-center justify-center p-4">
        <svg viewBox="0 0 100 100" className="h-28 w-28">
          {/* صفحه ساعت */}
          <circle cx="50" cy="50" r="48" fill="#111" stroke="#333" strokeWidth="1" />
          {/* نشانه‌های ساعت */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="50"
              y1="6"
              x2="50"
              y2={i % 3 === 0 ? "14" : "10"}
              stroke={i % 3 === 0 ? "#fff" : "#666"}
              strokeWidth={i % 3 === 0 ? "2.5" : "1.5"}
              strokeLinecap="round"
              transform={`rotate(${i * 30} 50 50)`}
            />
          ))}
          {/* عقربه ساعت */}
          <line
            x1="50" y1="50" x2="50" y2="28"
            stroke="#fff" strokeWidth="4" strokeLinecap="round"
            transform={`rotate(${hourAngle} 50 50)`}
          />
          {/* عقربه دقیقه */}
          <line
            x1="50" y1="50" x2="50" y2="16"
            stroke="#fff" strokeWidth="2.5" strokeLinecap="round"
            transform={`rotate(${minuteAngle} 50 50)`}
          />
          {/* عقربه ثانیه */}
          <line
            x1="50" y1="56" x2="50" y2="12"
            stroke="#f97316" strokeWidth="1.5" strokeLinecap="round"
            transform={`rotate(${secondAngle} 50 50)`}
          />
          <circle cx="50" cy="50" r="3" fill="#f97316" />
        </svg>
        <span className="mt-2 text-sm font-medium text-white/70">تهران</span>
      </div>
    </WidgetShell>
  );
}
