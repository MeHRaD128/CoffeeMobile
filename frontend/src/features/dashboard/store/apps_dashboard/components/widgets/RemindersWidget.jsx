import { useState } from "react";
import { Check } from "lucide-react";
import WidgetShell from "./WidgetShell";

const initialReminders = [
  { id: 1, title: "بررسی فاکتورهای معوق", done: false },
  { id: 2, title: "تماس با تأمین‌کننده", done: true },
  { id: 3, title: "گزارش هفتگی فروش", done: false },
];

/* ویجت یادآوری‌ها — مثل ویجت Reminders در iPadOS (با تیک قابل کلیک) */
export default function RemindersWidget() {
  const [reminders, setReminders] = useState(initialReminders);

  const toggleReminder = (id) => {
    setReminders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const remaining = reminders.filter((item) => !item.done).length;

  return (
    <WidgetShell size="small" className="bg-white/85">
      <div className="flex h-full flex-col p-4">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-xs font-bold text-orange-500">یادآوری‌ها</h4>
          <span className="text-2xl font-bold text-gray-800">
            {remaining.toLocaleString("fa-IR")}
          </span>
        </div>

        <div className="space-y-2">
          {reminders.map((reminder) => (
            <button
              key={reminder.id}
              onClick={() => toggleReminder(reminder.id)}
              className="flex w-full items-center gap-2 text-right"
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  reminder.done
                    ? "border-orange-500 bg-orange-500"
                    : "border-gray-300 bg-transparent"
                }`}
              >
                {reminder.done && <Check size={10} className="text-white" />}
              </span>
              <span
                className={`truncate text-[11px] transition-colors ${
                  reminder.done ? "text-gray-400 line-through" : "text-gray-700"
                }`}
              >
                {reminder.title}
              </span>
            </button>
          ))}
        </div>
      </div>
    </WidgetShell>
  );
}
