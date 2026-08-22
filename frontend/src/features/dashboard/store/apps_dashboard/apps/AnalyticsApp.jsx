import { BarChart3, PieChart, Activity } from "lucide-react";

const weeklyRevenue = [40, 65, 35, 80, 55, 75, 90];

const transactions = [
  { id: 1201, amount: "+۴,۲۰۰ تومان" },
  { id: 1202, amount: "+۴,۲۰۰ تومان" },
  { id: 1203, amount: "+۴,۲۰۰ تومان" },
];

const monthlySummary = [
  { value: "۲۸۴K", label: "درآمد کل" },
  { value: "۱.۲K", label: "سفارشات" },
  { value: "۸.۵K", label: "بازدیدها" },
  { value: "+۱۸٪", label: "رشد" },
];

export default function AnalyticsApp() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-6">
        {/* نمودار درآمد */}
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">درآمد</h3>
            <BarChart3 className="text-green-600" />
          </div>
          <div className="mb-4 flex h-32 items-end gap-2">
            {weeklyRevenue.map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-lg bg-gradient-to-t from-green-400 to-green-600"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <p className="text-sm text-gray-500">جریان درآمد هفته گذشته</p>
        </div>

        {/* نمودار دایره‌ای */}
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">توزیع هزینه‌ها</h3>
            <PieChart className="text-blue-600" />
          </div>
          <div className="flex justify-center">
            <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-[16px] border-blue-200">
              <div className="absolute inset-0 rounded-full border-t-[16px] border-blue-600" />
              <span className="text-2xl font-bold text-gray-800">۷۲٪</span>
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">کارایی عملیاتی</p>
        </div>

        {/* تراکنش‌ها */}
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">تراکنش‌ها</h3>
            <Activity className="text-purple-600" />
          </div>
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">فاکتور #{tx.id}</span>
                <span className="font-semibold text-green-600">{tx.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* گزارش ماهانه */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 p-8 text-white shadow-xl">
        <h2 className="mb-2 text-3xl font-bold">گزارش عملکرد ماهانه</h2>
        <p className="mb-6 text-white/80">تحلیل کامل از فعالیت‌های تجاری شما</p>
        <div className="grid grid-cols-4 gap-4">
          {monthlySummary.map((item) => (
            <div key={item.label} className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
              <h4 className="text-2xl font-bold">{item.value}</h4>
              <p className="text-sm text-white/80">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
