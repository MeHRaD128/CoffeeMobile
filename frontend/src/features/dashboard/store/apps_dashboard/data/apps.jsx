import {
  Home,
  Users,
  BarChart3,
  Calendar,
  ShoppingBag,
  DollarSign,
  MessageSquare,
  Mail,
  Briefcase,
  FileText,
  Layers3,
  Package,
} from "lucide-react";

import DashboardApp from "../apps/DashboardApp";
import CRMApp from "../apps/CRMApp";
import AnalyticsApp from "../apps/AnalyticsApp";
import FinanceApp from "../apps/FinanceApp";

export const apps = [
  { id: "dashboard", name: "داشبورد", icon: Home, color: "from-blue-400 to-blue-600", component: DashboardApp },
  { id: "crm", name: "مدیریت مشتری", icon: Users, color: "from-purple-400 to-purple-600", component: CRMApp },
  { id: "analytics", name: "تحلیل و گزارش", icon: BarChart3, color: "from-green-400 to-green-600", component: AnalyticsApp },
  { id: "calendar", name: "تقویم", icon: Calendar, color: "from-red-400 to-red-600" },
  { id: "commerce", name: "فروشگاه", icon: ShoppingBag, color: "from-yellow-400 to-orange-500" },
  { id: "finance", name: "مالی", icon: DollarSign, color: "from-emerald-400 to-emerald-600", component: FinanceApp },
  { id: "messages", name: "پیام‌ها", icon: MessageSquare, color: "from-indigo-400 to-indigo-600" },
  { id: "mail", name: "ایمیل", icon: Mail, color: "from-sky-400 to-sky-600" },
  { id: "projects", name: "پروژه‌ها", icon: Briefcase, color: "from-pink-400 to-pink-600" },
  { id: "files", name: "فایل‌ها", icon: FileText, color: "from-cyan-400 to-cyan-600" },
  { id: "erp", name: "ERP", icon: Layers3, color: "from-violet-400 to-violet-600" },
  { id: "inventory", name: "انبار", icon: Package, color: "from-amber-400 to-amber-600" },
];

export const dockApps = apps.slice(0, 6);
