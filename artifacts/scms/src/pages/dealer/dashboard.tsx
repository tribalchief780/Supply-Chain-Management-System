import AppLayout from "../../layouts/AppLayout";
import { useListOrders, useListInventory } from "@workspace/api-client-react";
import { useAuth } from "../../contexts/AuthContext";
import { ShoppingCart, Warehouse, Clock, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  processing: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

export default function DealerDashboard() {
  const { user } = useAuth();
  const { data: orders } = useListOrders({ dealerId: user?.id });
  const { data: inventory } = useListInventory({ dealerId: user?.id });

  const pending = orders?.filter(o => o.status === "pending").length ?? 0;
  const processing = orders?.filter(o => o.status === "processing").length ?? 0;
  const delivered = orders?.filter(o => o.status === "delivered").length ?? 0;

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Dealer Dashboard</h1>
          <p className="text-sm text-[hsl(215,15%,50%)]">Welcome back, {user?.name}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { icon: <ShoppingCart size={16} className="text-sky-600" />, label: "Total Orders", value: orders?.length ?? 0, color: "bg-sky-50" },
            { icon: <Clock size={16} className="text-amber-600" />, label: "Pending", value: pending, color: "bg-amber-50" },
            { icon: <Clock size={16} className="text-blue-600" />, label: "Processing", value: processing, color: "bg-blue-50" },
            { icon: <CheckCircle size={16} className="text-emerald-600" />, label: "Delivered", value: delivered, color: "bg-emerald-50" },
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
          {/* Recent orders */}
          <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3">Assigned Orders</h2>
            {orders && orders.length > 0 ? (
              <div className="space-y-2">
                {orders.slice(0, 6).map(order => (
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
              <p className="text-sm text-[hsl(215,15%,55%)]">No assigned orders</p>
            )}
          </div>

          {/* Inventory overview */}
          <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4">
            <h2 className="text-sm font-semibold text-[hsl(215,28%,17%)] mb-3 flex items-center gap-2">
              <Warehouse size={14} className="text-[hsl(199,89%,40%)]" /> Inventory
            </h2>
            {inventory && inventory.length > 0 ? (
              <div className="space-y-2">
                {inventory.map(item => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-[hsl(215,20%,95%)] last:border-0">
                    <div>
                      <p className="text-xs font-medium text-[hsl(215,28%,17%)]">{item.productName}</p>
                      {item.unitCost && <p className="text-[11px] text-[hsl(215,15%,55%)]">Cost: £{Number(item.unitCost).toFixed(2)}/unit</p>}
                    </div>
                    <span className={`text-xs font-semibold ${item.quantity < 5 ? "text-red-600" : "text-emerald-600"}`}>
                      {item.quantity} units
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[hsl(215,15%,55%)]">No inventory items</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
