import AppLayout from "../../layouts/AppLayout";
import { useListOrders, useUpdateOrder, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { motion } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  processing: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ["processing"],
  processing: ["shipped"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export default function DealerOrders() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: orders, isLoading } = useListOrders({ dealerId: user?.id });
  const updateMutation = useUpdateOrder();

  const handleStatusChange = async (orderId: number, status: string) => {
    await updateMutation.mutateAsync({ id: orderId, data: { status: status as never } });
    qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">My Orders</h1>
          <p className="text-sm text-[hsl(215,15%,50%)]">{orders?.length ?? 0} assigned orders</p>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [...Array(4)].map((_, i) => <div key={i} className="h-24 bg-white rounded-lg border border-[hsl(215,20%,90%)] animate-pulse" />)
          ) : orders?.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs text-[hsl(215,15%,50%)]">#{order.id}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[order.status] ?? ""}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[hsl(215,28%,17%)]">{order.productName}</p>
                  <p className="text-xs text-[hsl(215,15%,50%)] mt-0.5">Client: {order.clientName} · Qty: {order.quantity} · £{Number(order.totalPrice).toFixed(2)}</p>
                  {order.specifications && (
                    <p className="text-xs text-[hsl(215,15%,55%)] mt-1 italic">"{order.specifications}"</p>
                  )}
                  {order.estimatedDelivery && (
                    <p className="text-[11px] text-[hsl(215,15%,55%)] mt-1">ETA: {new Date(order.estimatedDelivery).toLocaleDateString("en-GB")}</p>
                  )}
                </div>
                <div className="flex flex-col gap-2 items-end">
                  {ALLOWED_TRANSITIONS[order.status]?.map((nextStatus) => (
                    <button
                      key={nextStatus}
                      onClick={() => handleStatusChange(order.id, nextStatus)}
                      disabled={updateMutation.isPending}
                      className="text-xs px-3 py-1.5 bg-[hsl(199,89%,40%)] text-white rounded-md hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50 whitespace-nowrap"
                    >
                      Mark as {nextStatus}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
          {!isLoading && !orders?.length && (
            <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-8 text-center text-[hsl(215,15%,55%)] text-sm">
              No orders assigned to you yet
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
