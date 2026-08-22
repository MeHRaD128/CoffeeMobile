import { TrendingUp, TrendingDown } from "lucide-react";
import WidgetShell from "./WidgetShell";

const stocks = [
  { symbol: "طلا", price: "۳,۴۲۰", change: "+۲.۴٪", up: true, points: "0,22 10,18 20,20 30,12 40,15 50,8 60,10 70,4" },
  { symbol: "دلار", price: "۶۱,۵۰۰", change: "-۰.۸٪", up: false, points: "0,8 10,12 20,10 30,15 40,13 50,18 60,16 70,20" },
  { symbol: "بیت‌کوین", price: "۹۸,۲۰۰", change: "+۵.۱٪", up: true, points: "0,20 10,16 20,18 30,10 40,13 50,6 60,9 70,2" },
];

/* ویجت سهام — مثل ویجت Stocks در iPadOS */
export default function StocksWidget() {
  return (
    <WidgetShell size="medium" className="bg-gray-900/90 text-white">
      <div className="flex h-full flex-col justify-between p-5">
        <h4 className="text-xs font-bold text-white/50">بازارها</h4>
        <div className="space-y-2.5">
          {stocks.map((stock) => (
            <div key={stock.symbol} className="flex items-center justify-between gap-3">
              <div className="w-16">
                <p className="text-sm font-bold">{stock.symbol}</p>
              </div>

              <svg viewBox="0 0 70 24" className="h-6 flex-1">
                <polyline
                  points={stock.points}
                  fill="none"
                  stroke={stock.up ? "#34d399" : "#f87171"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="flex w-24 items-center justify-end gap-2">
                <span className="text-sm font-semibold">{stock.price}</span>
                <span
                  className={`flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    stock.up ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {stock.up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {stock.change}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </WidgetShell>
  );
}
