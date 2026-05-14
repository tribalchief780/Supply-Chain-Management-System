import AppLayout from "../../layouts/AppLayout";
import { useListOrders } from "@workspace/api-client-react";
import { useAuth } from "../../contexts/AuthContext";
import { motion } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  processing: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];

function OrderProgress({ status }: { status: string }) {
  if (status === "cancelled") return <span className="text-xs text-red-500">Cancelled</span>;
  const currentIdx = STATUS_STEPS.indexOf(status);
  return (
    <div className="flex items-center gap-1 mt-2">
      {STATUS_STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-1">
          <div className={`w-2 h-2 rounded-full ${i <= currentIdx ? "bg-[hsl(199,89%,40%)]" : "bg-[hsl(215,20%,88%)]"}`} />
          {i < STATUS_STEPS.length - 1 && (
            <div className={`w-8 h-0.5 ${i < currentIdx ? "bg-[hsl(199,89%,40%)]" : "bg-[hsl(215,20%,88%)]"}`} />
          )}
        </div>
      ))}
      <span className="text-[10px] text-[hsl(215,15%,55%)] ml-1 capitalize">{status}</span>
    </div>
  );
}

export default function ClientOrders() {
  const { user } = useAuth();
  const { data: orders, isLoading } = useListOrders({ clientId: user?.id });

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">My Orders</h1>
          <p className="text-sm text-[hsl(215,15%,50%)]">{orders?.length ?? 0} total orders</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [...Array(4)].map((_, i) => <div key={i} className="h-28 bg-white rounded-lg border border-[hsl(215,20%,90%)] animate-pulse" />)
          ) : orders?.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-[hsl(215,15%,50%)]">Order #{order.id}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[order.status] ?? ""}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[hsl(215,28%,17%)]">{order.productName}</p>
                  <p className="text-xs text-[hsl(215,15%,55%)] mt-0.5">
                    Qty: {order.quantity} · Total: <strong>£{Number(order.totalPrice).toFixed(2)}</strong>
                    {order.dealerName && ` · Handled by: ${order.dealerName}`}
                  </p>
                  {order.specifications && (
                    <p className="text-xs text-[hsl(215,15%,55%)] mt-0.5 italic">Specs: "{order.specifications}"</p>
                  )}
                  <OrderProgress status={order.status} />
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-[11px] text-[hsl(215,15%,55%)]">{new Date(order.createdAt).toLocaleDateString("en-GB")}</p>
                  {order.estimatedDelivery && (
                    <p className="text-[11px] text-[hsl(199,89%,40%)] mt-0.5">ETA: {new Date(order.estimatedDelivery).toLocaleDateString("en-GB")}</p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
          {!isLoading && !orders?.length && (
            <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-8 text-center text-[hsl(215,15%,55%)] text-sm">
              No orders placed yet
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
