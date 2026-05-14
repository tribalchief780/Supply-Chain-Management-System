import AppLayout from "../../layouts/AppLayout";
import { useListOrders, useGetRecentFeedback } from "@workspace/api-client-react";
import { useAuth } from "../../contexts/AuthContext";
import { ShoppingCart, MessageSquare, Clock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  processing: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

export default function ClientDashboard() {
  const { user } = useAuth();
  const { data: orders } = useListOrders({ clientId: user?.id });
  const { data: feedback } = useGetRecentFeedback({ limit: 3 });

  const active = orders?.filter(o => !["delivered", "cancelled"].includes(o.status)).length ?? 0;
  const delivered = orders?.filter(o => o.status === "delivered").length ?? 0;

  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">My Dashboard</h1>
          <p className="text-sm text-[hsl(215,15%,50%)]">Welcome back, {user?.name}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { icon: <ShoppingCart size={16} className="text-sky-600" />, label: "Total Orders", value: orders?.length ?? 0, color: "bg-sky-50" },
            { icon: <Clock size={16} className="text-amber-600" />, label: "Active", value: active, color: "bg-amber-50" },
            { icon: <CheckCircle size={16} className="text-emerald-600" />, label: "Delivered", value: delivered, color: "bg-emerald-50" },
            { icon: <MessageSquare size={16} className="text-violet-600" />, label: "Feedback Given", value: feedback?.length ?? 0, color: "bg-violet-50" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4 flex items-start gap-3"
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${stat.color}`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-xs text-[hsl(215,15%,50%)] font-medium">{stat.label}</p>
                <p className="text-xl font-bold text-[hsl(215,28%,17%)]">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3">Recent Orders</h2>
            {orders && orders.length > 0 ? (
              <div className="space-y-2">
                {orders.slice(0, 5).map(order => (
                  <div key={order.id} className="flex items-center justify-between py-2 border-b border-[hsl(215,20%,95%)] last:border-0">
                    <div>
                      <p className="text-xs font-medium text-[hsl(215,28%,17%)]">{order.productName}</p>
                      <p className="text-[11px] text-[hsl(215,15%,55%)]">Qty: {order.quantity} · £{Number(order.totalPrice).toFixed(2)}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[order.status] ?? ""}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[hsl(215,15%,55%)]">No orders yet</p>
            )}
          </div>

          <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3">My Feedback</h2>
            {feedback && feedback.length > 0 ? (
              <div className="space-y-3">
                {feedback.map(fb => (
                  <div key={fb.id} className="border-b border-[hsl(215,20%,95%)] last:border-0 pb-2.5 last:pb-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-medium text-[hsl(215,28%,17%)]">{fb.productName ?? "General"}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(s => (
                          <span key={s} className={`text-xs ${s <= fb.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-[hsl(215,15%,55%)] line-clamp-2">{fb.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[hsl(215,15%,55%)]">No feedback submitted yet</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
