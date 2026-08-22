import { Sun, Cloud, CloudSun, MapPin } from "lucide-react";
import WidgetShell from "./WidgetShell";

const hourlyForecast = [
  { hour: "الان", temp: "۲۴°", icon: Sun },
  { hour: "۱۴", temp: "۲۶°", icon: Sun },
  { hour: "۱۵", temp: "۲۵°", icon: CloudSun },
  { hour: "۱۶", temp: "۲۳°", icon: CloudSun },
  { hour: "۱۷", temp: "۲۱°", icon: Cloud },
  { hour: "۱۸", temp: "۱۹°", icon: Cloud },
];

/* ویجت آب‌وهوا — مثل ویجت Weather در iPadOS */
export default function WeatherWidget() {
  return (
    <WidgetShell
      size="medium"
      className="bg-gradient-to-br from-sky-400 via-blue-500 to-blue-600 text-white"
    >
      <div className="flex h-full flex-col justify-between p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1 text-sm font-medium text-white/90">
              <MapPin size={14} />
              <span>تهران</span>
            </div>
            <h3 className="mt-1 text-5xl font-light">۲۴°</h3>
          </div>
          <div className="text-left">
            <Sun size={36} className="mr-auto text-yellow-300" />
            <p className="mt-1 text-sm text-white/90">آفتابی</p>
            <p className="text-xs text-white/70">بیشینه ۲۶° کمینه ۱۷°</p>
          </div>
        </div>

        <div className="flex justify-between border-t border-white/20 pt-3">
          {hourlyForecast.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.hour} className="flex flex-col items-center gap-1">
                <span className="text-xs text-white/70">{item.hour}</span>
                <Icon size={18} className="text-yellow-200" />
                <span className="text-sm font-semibold">{item.temp}</span>
              </div>
            );
          })}
        </div>
      </div>
    </WidgetShell>
  );
}
