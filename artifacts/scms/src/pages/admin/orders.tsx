import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { useListOrders, useUpdateOrder, useListUsers, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { motion } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  processing: "bg-blue-50 text-blue-700 border border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const qc = useQueryClient();
  const { data: orders, isLoading } = useListOrders({ status: statusFilter as never || undefined });
  const { data: dealers } = useListUsers({ role: "dealer" });
  const updateMutation = useUpdateOrder();

  const handleStatusChange = async (orderId: number, status: string) => {
    await updateMutation.mutateAsync({ id: orderId, data: { status: status as never } });
    qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
  };

  const handleAssignDealer = async (orderId: number, dealerId: number) => {
    await updateMutation.mutateAsync({ id: orderId, data: { dealerId } });
    qc.invalidateQueries({ queryKey: getListOrdersQueryKey() });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Orders</h1>
            <p className="text-sm text-[hsl(215,15%,50%)]">{orders?.length ?? 0} orders</p>
          </div>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-[hsl(215,15%,55%)]" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="border border-[hsl(215,20%,88%)] rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]"
            >
              <option value="">All statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[hsl(216,33%,97%)] border-b border-[hsl(215,20%,90%)]">
              <tr>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Order</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Client</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Product</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Qty</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Total</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Dealer</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-[hsl(215,20%,95%)]">
                    {[...Array(7)].map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : orders?.map((order) => (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-[hsl(215,20%,95%)] last:border-0 hover:bg-[hsl(216,33%,98%)] transition-colors"
                >
                  <td className="px-4 py-3 text-[hsl(215,15%,50%)] text-xs">#{order.id}</td>
                  <td className="px-4 py-3 font-medium text-[hsl(215,28%,17%)]">{order.clientName}</td>
                  <td className="px-4 py-3 text-[hsl(215,15%,45%)]">{order.productName}</td>
                  <td className="px-4 py-3">{order.quantity}</td>
                  <td className="px-4 py-3 font-medium">£{Number(order.totalPrice).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.dealerId ?? ""}
                      onChange={e => e.target.value && handleAssignDealer(order.id, Number(e.target.value))}
                      className="border border-[hsl(215,20%,88%)] rounded px-2 py-1 text-xs focus:outline-none focus:border-[hsl(199,89%,40%)]"
                    >
                      <option value="">Unassigned</option>
                      {dealers?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={e => handleStatusChange(order.id, e.target.value)}
                      className={`rounded px-2 py-1 text-[11px] font-medium border focus:outline-none ${STATUS_STYLES[order.status] ?? ""}`}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
