import { Users, TrendingUp, Activity } from "lucide-react";

const crmStats = [
  { value: "۲,۴۸۵", label: "کل مشتریان", icon: Users, color: "from-purple-500 to-pink-600" },
  { value: "+۱۸.۴٪", label: "رشد ماهانه", icon: TrendingUp, color: "from-blue-500 to-cyan-600" },
  { value: "۱,۲۳۴", label: "مشتریان فعال", icon: Activity, color: "from-green-500 to-emerald-600" },
];

const customers = [
  { name: "علی احمدی", email: "ali@example.com", status: "فعال" },
  { name: "سارا محمدی", email: "sara@example.com", status: "در انتظار" },
  { name: "رضا کریمی", email: "reza@example.com", status: "فعال" },
  { name: "مریم حسینی", email: "maryam@example.com", status: "فعال" },
];

export default function CRMApp() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-6">
        {crmStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`rounded-3xl bg-gradient-to-br ${stat.color} p-6 text-white shadow-xl`}
            >
              <Icon size={32} className="mb-3" />
              <h3 className="text-3xl font-bold">{stat.value}</h3>
              <p className="text-white/80">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <h3 className="mb-4 text-xl font-bold text-gray-800">مشتریان جدید</h3>
        <div className="space-y-3">
          {customers.map((customer) => (
            <div
              key={customer.email}
              className="flex items-center justify-between rounded-2xl bg-gray-50 p-4 transition-colors hover:bg-gray-100"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-purple-600 font-semibold text-white">
                  {customer.name[0]}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{customer.name}</h4>
                  <p className="text-sm text-gray-500">{customer.email}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  customer.status === "فعال"
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {customer.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
