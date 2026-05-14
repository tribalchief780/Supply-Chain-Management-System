import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import {
  useListProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  getListProductsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Product = {
  id: number;
  name: string;
  description?: string | null;
  category: string;
  price: number;
  stock: number;
  status: string;
  sku?: string | null;
};

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  low_stock: "bg-amber-50 text-amber-700 border border-amber-200",
  discontinued: "bg-gray-100 text-gray-600 border border-gray-200",
};

function ProductModal({ product, onClose }: { product?: Product | null; onClose: () => void }) {
  const qc = useQueryClient();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const isEdit = !!product;

  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "",
    price: product?.price?.toString() ?? "",
    stock: product?.stock?.toString() ?? "",
    sku: product?.sku ?? "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      description: form.description || undefined,
      category: form.category,
      price: parseFloat(form.price),
      stock: parseInt(form.stock),
      sku: form.sku || undefined,
    };
    if (isEdit && product) {
      await updateMutation.mutateAsync({ id: product.id, data });
    } else {
      await createMutation.mutateAsync({ data });
    }
    await qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
    onClose();
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-[hsl(215,20%,88%)] shadow-xl w-full max-w-md p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[hsl(215,28%,17%)]">{isEdit ? "Edit Product" : "New Product"}</h2>
          <button onClick={onClose} className="text-[hsl(215,15%,55%)] hover:text-[hsl(215,28%,17%)]"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Product Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Category *</label>
              <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">SKU</label>
              <input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Price (£) *</label>
              <input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Stock *</label>
              <input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)] resize-none" />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-[hsl(215,20%,88%)] text-[hsl(215,28%,30%)] rounded-md py-2 text-sm hover:bg-[hsl(215,20%,96%)] transition-colors">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50">
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const qc = useQueryClient();
  const { data: products, isLoading } = useListProducts({ search: search || undefined });
  const deleteMutation = useDeleteProduct();

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await deleteMutation.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Products</h1>
            <p className="text-sm text-[hsl(215,15%,50%)]">{products?.length ?? 0} total products</p>
          </div>
          <button
            onClick={() => { setEditingProduct(null); setShowModal(true); }}
            className="flex items-center gap-1.5 bg-[hsl(199,89%,40%)] text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors"
          >
            <Plus size={14} /> Add Product
          </button>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4 mb-4">
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(215,15%,55%)]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full border border-[hsl(215,20%,88%)] rounded-md pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[hsl(216,33%,97%)] border-b border-[hsl(215,20%,90%)]">
              <tr>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Product</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Category</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Price</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Stock</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Status</th>
                <th className="text-right text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-[hsl(215,20%,95%)]">
                    {[...Array(6)].map((__, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : products?.map((product) => (
                <motion.tr
                  key={product.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-[hsl(215,20%,95%)] last:border-0 hover:bg-[hsl(216,33%,98%)] transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-[hsl(215,28%,17%)]">{product.name}</div>
                    {product.sku && <div className="text-[11px] text-[hsl(215,15%,55%)]">{product.sku}</div>}
                  </td>
                  <td className="px-4 py-3 text-[hsl(215,15%,45%)]">{product.category}</td>
                  <td className="px-4 py-3 font-medium">£{Number(product.price).toFixed(2)}</td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[product.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {product.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => { setEditingProduct(product as Product); setShowModal(true); }} className="text-[hsl(215,15%,55%)] hover:text-[hsl(199,89%,40%)] p-1 mr-1 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(product.id)} className="text-[hsl(215,15%,55%)] hover:text-red-500 p-1 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <ProductModal
            product={editingProduct}
            onClose={() => { setShowModal(false); setEditingProduct(null); }}
          />
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
