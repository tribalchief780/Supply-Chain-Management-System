import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  Warehouse,
  LogOut,
  ChevronRight,
  Layers,
  Sparkles,
} from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard size={16} /> },
  { label: "Products", href: "/admin/products", icon: <Package size={16} /> },
  { label: "Orders", href: "/admin/orders", icon: <ShoppingCart size={16} /> },
  { label: "Users", href: "/admin/users", icon: <Users size={16} /> },
  { label: "Feedback", href: "/admin/feedback", icon: <MessageSquare size={16} /> },
  { label: "AI Forecast", href: "/admin/forecasting", icon: <Sparkles size={16} /> },
];

const dealerNav: NavItem[] = [
  { label: "Dashboard", href: "/dealer/dashboard", icon: <LayoutDashboard size={16} /> },
  { label: "Inventory", href: "/dealer/inventory", icon: <Warehouse size={16} /> },
  { label: "Orders", href: "/dealer/orders", icon: <ShoppingCart size={16} /> },
];

const clientNav: NavItem[] = [
  { label: "Dashboard", href: "/client/dashboard", icon: <LayoutDashboard size={16} /> },
  { label: "Products", href: "/client/products", icon: <Package size={16} /> },
  { label: "Orders", href: "/client/orders", icon: <ShoppingCart size={16} /> },
  { label: "Feedback", href: "/client/feedback", icon: <MessageSquare size={16} /> },
];

const roleBadgeColors: Record<string, string> = {
  admin: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
  dealer: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
  client: "bg-sky-500/20 text-sky-300 border border-sky-500/30",
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const nav =
    user?.role === "admin" ? adminNav : user?.role === "dealer" ? dealerNav : clientNav;

  return (
    <div className="flex h-screen bg-[hsl(216,33%,97%)] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-[hsl(215,35%,15%)] flex flex-col border-r border-[hsl(215,30%,22%)]">
        {/* Logo */}
        <div className="px-4 py-5 border-b border-[hsl(215,30%,22%)]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[hsl(199,89%,48%)] flex items-center justify-center flex-shrink-0">
              <Layers size={14} className="text-white" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight tracking-tight">SCMS</div>
              <div className="text-[hsl(210,20%,55%)] text-[10px] leading-tight">Supply Chain</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {nav.map((item) => {
            const active = location === item.href || location.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} asChild>
                <motion.a
                  whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors ${
                    active
                      ? "bg-[hsl(199,89%,48%)] text-white font-medium"
                      : "text-[hsl(210,20%,70%)] hover:bg-[hsl(215,30%,22%)] hover:text-white"
                  }`}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight size={12} className="opacity-60" />}
                </motion.a>
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="px-3 py-3 border-t border-[hsl(215,30%,22%)]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-7 h-7 rounded-full bg-[hsl(199,89%,48%)] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-semibold">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-white text-xs font-medium truncate">{user?.name}</div>
              <div className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-medium mt-0.5 ${roleBadgeColors[user?.role ?? "client"]}`}>
                {user?.role?.toUpperCase()}
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[hsl(210,20%,60%)] hover:bg-[hsl(0,75%,45%)] hover:text-white transition-colors text-xs"
          >
            <LogOut size={13} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <motion.div
          key={location}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
