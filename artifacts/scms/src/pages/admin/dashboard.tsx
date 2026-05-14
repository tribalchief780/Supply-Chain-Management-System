import AppLayout from "../../layouts/AppLayout";
import {
  useGetDashboardSummary,
  useGetOrderStatusBreakdown,
  useGetRecentOrders,
  useGetLowStockProducts,
  useGetRecentFeedback,
} from "@workspace/api-client-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { Package, ShoppingCart, Users, DollarSign, AlertTriangle, MessageSquare, TrendingUp, Clock } from "lucide-react";
import { motion } from "framer-motion";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  processing: "#3b82f6",
  shipped: "#8b5cf6",
  delivered: "#10b981",
  cancelled: "#ef4444",
};

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4 flex items-start gap-3"
    >
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-[hsl(215,15%,50%)] font-medium">{label}</p>
        <p className="text-xl font-bold text-[hsl(215,28%,17%)] leading-tight">{value}</p>
        {sub && <p className="text-xs text-[hsl(215,15%,55%)] mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 border border-amber-200",
    processing: "bg-blue-50 text-blue-700 border border-blue-200",
    shipped: "bg-purple-50 text-purple-700 border border-purple-200",
    delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    cancelled: "bg-red-50 text-red-700 border border-red-200",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${colors[status] ?? "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

export default function AdminDashboard() {
  const { data: summary, isLoading: sumLoading } = useGetDashboardSummary();
  const { data: breakdown } = useGetOrderStatusBreakdown();
  const { data: recentOrders } = useGetRecentOrders({ limit: 6 });
  const { data: lowStock } = useGetLowStockProducts();
  const { data: recentFeedback } = useGetRecentFeedback({ limit: 4 });

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Dashboard</h1>
          <p className="text-sm text-[hsl(215,15%,50%)]">Supply chain overview</p>
        </div>

        {sumLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-20 bg-white rounded-lg border border-[hsl(215,20%,90%)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon={<Package size={16} className="text-sky-600" />} label="Total Products" value={summary?.totalProducts ?? 0} color="bg-sky-50" />
            <StatCard icon={<ShoppingCart size={16} className="text-violet-600" />} label="Total Orders" value={summary?.totalOrders ?? 0} sub={`${summary?.pendingOrders ?? 0} pending`} color="bg-violet-50" />
            <StatCard icon={<Users size={16} className="text-emerald-600" />} label="Total Users" value={summary?.totalUsers ?? 0} sub={`${summary?.totalDealers ?? 0} dealers, ${summary?.totalClients ?? 0} clients`} color="bg-emerald-50" />
            <StatCard icon={<DollarSign size={16} className="text-amber-600" />} label="Revenue" value={`£${(summary?.totalRevenue ?? 0).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} sub="Delivered orders" color="bg-amber-50" />
            <StatCard icon={<TrendingUp size={16} className="text-blue-600" />} label="Delivered" value={summary?.deliveredOrders ?? 0} color="bg-blue-50" />
            <StatCard icon={<Clock size={16} className="text-orange-600" />} label="Pending" value={summary?.pendingOrders ?? 0} color="bg-orange-50" />
            <StatCard icon={<AlertTriangle size={16} className="text-red-600" />} label="Low Stock" value={summary?.lowStockCount ?? 0} sub="Products" color="bg-red-50" />
            <StatCard icon={<MessageSquare size={16} className="text-pink-600" />} label="Pending Feedback" value={summary?.pendingFeedback ?? 0} color="bg-pink-50" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
          {/* Chart */}
          <div className="lg:col-span-1 bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-4">Order Status</h2>
            {breakdown && breakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={breakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => [v, "Orders"]} />
                  <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                    {breakdown.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#94a3b8"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-40 flex items-center justify-center text-[hsl(215,15%,60%)] text-sm">No data</div>
            )}
          </div>

          {/* Low stock */}
          <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3 flex items-center gap-2">
              <AlertTriangle size={14} className="text-red-500" /> Low Stock Alerts
            </h2>
            {lowStock && lowStock.length > 0 ? (
              <div className="space-y-2">
                {lowStock.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-1.5 border-b border-[hsl(215,20%,94%)] last:border-0">
                    <div>
                      <p className="text-xs font-medium text-[hsl(215,28%,17%)]">{p.name}</p>
                      <p className="text-[11px] text-[hsl(215,15%,55%)]">{p.category}</p>
                    </div>
                    <span className="text-xs font-semibold text-red-600">{p.stock} left</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[hsl(215,15%,60%)]">All products sufficiently stocked</p>
            )}
          </div>

          {/* Recent feedback */}
          <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3">Recent Feedback</h2>
            {recentFeedback && recentFeedback.length > 0 ? (
              <div className="space-y-2.5">
                {recentFeedback.map((fb) => (
                  <div key={fb.id} className="border-b border-[hsl(215,20%,94%)] last:border-0 pb-2.5 last:pb-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-medium text-[hsl(215,28%,17%)]">{fb.clientName ?? "Client"}</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s} className={`text-[10px] ${s <= fb.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-[hsl(215,15%,55%)] line-clamp-2">{fb.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[hsl(215,15%,60%)]">No feedback yet</p>
            )}
          </div>
        </div>

        {/* Recent orders */}
        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
          <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3">Recent Orders</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(215,20%,92%)]">
                  <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] pb-2 pr-4">#</th>
                  <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] pb-2 pr-4">Client</th>
                  <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] pb-2 pr-4">Product</th>
                  <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] pb-2 pr-4">Qty</th>
                  <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] pb-2 pr-4">Total</th>
                  <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders?.map((order) => (
                  <tr key={order.id} className="border-b border-[hsl(215,20%,95%)] last:border-0">
                    <td className="py-2 pr-4 text-[hsl(215,15%,50%)] text-xs">#{order.id}</td>
                    <td className="py-2 pr-4 text-xs font-medium text-[hsl(215,28%,17%)]">{order.clientName}</td>
                    <td className="py-2 pr-4 text-xs text-[hsl(215,15%,45%)]">{order.productName}</td>
                    <td className="py-2 pr-4 text-xs">{order.quantity}</td>
                    <td className="py-2 pr-4 text-xs font-medium">£{Number(order.totalPrice).toFixed(2)}</td>
                    <td className="py-2"><StatusBadge status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
