import { Wallet, TrendingUp, CreditCard, Clock } from "lucide-react";

const bankCards = [
  { bank: "بانک ملی", balance: "۱۵۰,۰۰۰" },
  { bank: "بانک ملت", balance: "۱۳۴,۴۳۰" },
];

const recentTransactions = [
  { title: "پرداخت فاکتور", amount: "+۴,۲۰۰", type: "income" },
  { title: "خرید محصول", amount: "-۱,۵۰۰", type: "expense" },
  { title: "واریز مشتری", amount: "+۸,۰۰۰", type: "income" },
  { title: "هزینه عملیاتی", amount: "-۲,۳۰۰", type: "expense" },
];

export default function FinanceApp() {
  return (
    <div className="space-y-6">
      {/* موجودی کل */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-green-600 p-8 text-white shadow-xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="mb-2 text-white/80">موجودی کل</p>
            <h2 className="text-5xl font-bold">۲۸۴,۴۳۰ تومان</h2>
            <div className="mt-4 flex items-center gap-2 text-white/90">
              <TrendingUp size={20} />
              <span>+۱۸.۴٪ این ماه</span>
            </div>
          </div>
          <Wallet size={48} className="text-white/60" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* کارت‌های بانکی */}
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">کارت‌های بانکی</h3>
            <CreditCard className="text-gray-600" />
          </div>
          <div className="space-y-4">
            {bankCards.map((card) => (
              <div
                key={card.bank}
                className="rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 p-4 text-white"
              >
                <p className="mb-2 text-sm text-white/70">{card.bank}</p>
                <h4 className="text-2xl font-bold">{card.balance} تومان</h4>
              </div>
            ))}
          </div>
        </div>

        {/* تراکنش‌های اخیر */}
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-800">تراکنش‌های اخیر</h3>
            <Clock className="text-gray-600" />
          </div>
          <div className="space-y-3">
            {recentTransactions.map((tx) => (
              <div
                key={tx.title}
                className="flex items-center justify-between rounded-xl bg-gray-50 p-3"
              >
                <span className="text-sm text-gray-700">{tx.title}</span>
                <span
                  className={`font-semibold ${
                    tx.type === "income" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {tx.amount} تومان
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
