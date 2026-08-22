import {
  Sparkles,
  Users,
  TrendingUp,
  Activity,
  DollarSign,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";
import { StatCard, QuickStatCard } from "../components/StatCards";

const quickStats = [
  { title: "درآمد", value: "۲۸۴.۴K", color: "from-green-400 to-emerald-600", icon: DollarSign },
  { title: "سفارشات", value: "۱,۲۳۴", color: "from-blue-400 to-blue-600", icon: ShoppingBag },
  { title: "بازدیدکنندگان", value: "۸,۵۴۲", color: "from-purple-400 to-purple-600", icon: Users },
  { title: "رشد", value: "+۱۸.۴٪", color: "from-orange-400 to-red-600", icon: TrendingUp },
];

const recentActivities = [
  { id: 1, title: "سفارش جدید #۱۲۳۴", time: "۵ دقیقه پیش" },
  { id: 2, title: "سفارش جدید #۱۲۳۵", time: "۱۲ دقیقه پیش" },
  { id: 3, title: "پرداخت موفق #۱۲۳۶", time: "۲۵ دقیقه پیش" },
  { id: 4, title: "ثبت‌نام مشتری جدید", time: "۱ ساعت پیش" },
  { id: 5, title: "به‌روزرسانی موجودی انبار", time: "۲ ساعت پیش" },
];

export default function DashboardApp() {
  return (
    <div className="space-y-6">
      {/* بخش خوش‌آمدگویی */}
      <div className="rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 p-8 text-white shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-bold">سلام، مهراد! 👋</h1>
            <p className="text-lg text-white/80">به داشبورد مدیریت کافه‌قسطی خوش آمدید</p>
          </div>
          <Sparkles size={48} className="text-white/60" />
        </div>
        <div className="mt-8 grid grid-cols-3 gap-4">
          <StatCard title="کل مشتریان" value="۲,۴۸۵" icon={Users} />
          <StatCard title="فروش امروز" value="۱۲.۵M" icon={TrendingUp} />
          <StatCard title="پروژه‌های فعال" value="۴۲" icon={Activity} />
        </div>
      </div>

      {/* آمار سریع */}
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {quickStats.map((stat) => (
          <QuickStatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* فعالیت‌های اخیر */}
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <h3 className="mb-4 text-xl font-bold text-gray-800">فعالیت‌های اخیر</h3>
        <div className="space-y-3">
          {recentActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between rounded-2xl bg-gray-50 p-4 transition-colors hover:bg-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                  <Activity className="text-blue-600" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{activity.title}</h4>
                  <p className="text-sm text-gray-500">{activity.time}</p>
                </div>
              </div>
              <ChevronRight className="text-gray-400 rotate-180" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
