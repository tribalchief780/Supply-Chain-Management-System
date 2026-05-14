import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { useListInventory, useCreateInventoryItem, useUpdateInventoryItem, useDeleteInventoryItem, useListProducts, getListInventoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type InventoryItem = {
  id: number;
  productId: number;
  productName?: string | null;
  quantity: number;
  unitCost?: number | null;
};

function InventoryModal({ item, dealerId, onClose }: { item?: InventoryItem | null; dealerId: number; onClose: () => void }) {
  const qc = useQueryClient();
  const createMutation = useCreateInventoryItem();
  const updateMutation = useUpdateInventoryItem();
  const { data: products } = useListProducts();
  const isEdit = !!item;

  const [form, setForm] = useState({
    productId: item?.productId?.toString() ?? "",
    quantity: item?.quantity?.toString() ?? "",
    unitCost: item?.unitCost?.toString() ?? "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit && item) {
      await updateMutation.mutateAsync({ id: item.id, data: { quantity: parseInt(form.quantity), unitCost: form.unitCost ? parseFloat(form.unitCost) : undefined } });
    } else {
      await createMutation.mutateAsync({ data: { productId: parseInt(form.productId), quantity: parseInt(form.quantity), unitCost: form.unitCost ? parseFloat(form.unitCost) : undefined, dealerId } as never });
    }
    qc.invalidateQueries({ queryKey: getListInventoryQueryKey() });
    onClose();
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-[hsl(215,20%,88%)] shadow-xl w-full max-w-sm p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[hsl(215,28%,17%)]">{isEdit ? "Update Stock" : "Add Inventory"}</h2>
          <button onClick={onClose} className="text-[hsl(215,15%,55%)] hover:text-[hsl(215,28%,17%)]"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          {!isEdit && (
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Product *</label>
              <select value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]">
                <option value="">Select product</option>
                {products?.filter(p => p.status !== "discontinued").map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Quantity *</label>
            <input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} required min="0" className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
          </div>
          <div>
            <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Unit Cost (£)</label>
            <input type="number" step="0.01" value={form.unitCost} onChange={e => setForm(f => ({ ...f, unitCost: e.target.value }))} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-[hsl(215,20%,88%)] text-[hsl(215,28%,30%)] rounded-md py-2 text-sm hover:bg-[hsl(215,20%,96%)] transition-colors">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50">
              {isPending ? "Saving..." : isEdit ? "Update" : "Add"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function DealerInventory() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: inventory, isLoading } = useListInventory({ dealerId: user?.id });
  const deleteMutation = useDeleteInventoryItem();
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this inventory item?")) return;
    await deleteMutation.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListInventoryQueryKey() });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">My Inventory</h1>
            <p className="text-sm text-[hsl(215,15%,50%)]">{inventory?.length ?? 0} products stocked</p>
          </div>
          <button onClick={() => { setEditingItem(null); setShowModal(true); }} className="flex items-center gap-1.5 bg-[hsl(199,89%,40%)] text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors">
            <Plus size={14} /> Add Stock
          </button>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[hsl(216,33%,97%)] border-b border-[hsl(215,20%,90%)]">
              <tr>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Product</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Quantity</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Unit Cost</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Last Updated</th>
                <th className="text-right text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-b border-[hsl(215,20%,95%)]">
                    {[...Array(5)].map((__, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}
                  </tr>
                ))
              ) : inventory?.map((item) => (
                <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-[hsl(215,20%,95%)] last:border-0 hover:bg-[hsl(216,33%,98%)] transition-colors">
                  <td className="px-4 py-3 font-medium text-[hsl(215,28%,17%)]">{item.productName}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${item.quantity < 5 ? "text-red-600" : item.quantity < 10 ? "text-amber-600" : "text-emerald-600"}`}>
                      {item.quantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[hsl(215,15%,45%)]">{item.unitCost ? `£${Number(item.unitCost).toFixed(2)}` : "—"}</td>
                  <td className="px-4 py-3 text-[hsl(215,15%,50%)] text-xs">{new Date(item.lastUpdated).toLocaleDateString("en-GB")}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => { setEditingItem(item as InventoryItem); setShowModal(true); }} className="text-[hsl(215,15%,55%)] hover:text-[hsl(199,89%,40%)] p-1 mr-1 transition-colors"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(item.id)} className="text-[hsl(215,15%,55%)] hover:text-red-500 p-1 transition-colors"><Trash2 size={14} /></button>
                  </td>
                </motion.tr>
              ))}
              {!isLoading && !inventory?.length && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[hsl(215,15%,55%)] text-sm">No inventory items yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && <InventoryModal item={editingItem} dealerId={user?.id ?? 0} onClose={() => { setShowModal(false); setEditingItem(null); }} />}
      </AnimatePresence>
    </AppLayout>
  );
}
