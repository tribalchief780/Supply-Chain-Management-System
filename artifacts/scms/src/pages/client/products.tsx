import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { useListProducts, useCreateOrder, getListProductsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Search, ShoppingCart, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Product = {
  id: number;
  name: string;
  description?: string | null;
  category: string;
  price: number;
  stock: number;
  status: string;
};

function OrderModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const qc = useQueryClient();
  const createOrder = useCreateOrder();
  const [quantity, setQuantity] = useState("1");
  const [specifications, setSpecifications] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createOrder.mutateAsync({ data: { productId: product.id, quantity: parseInt(quantity), specifications: specifications || undefined } });
    qc.invalidateQueries({ queryKey: getListProductsQueryKey() });
    setDone(true);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-[hsl(215,20%,88%)] shadow-xl w-full max-w-sm p-5"
      >
        {done ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
              <ShoppingCart size={20} className="text-emerald-500" />
            </div>
            <h2 className="text-base font-semibold text-[hsl(215,28%,17%)] mb-1">Order Placed!</h2>
            <p className="text-sm text-[hsl(215,15%,55%)]">Your order for <strong>{product.name}</strong> has been submitted.</p>
            <button onClick={onClose} className="mt-4 w-full bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors">Done</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[hsl(215,28%,17%)]">Place Order</h2>
              <button onClick={onClose} className="text-[hsl(215,15%,55%)] hover:text-[hsl(215,28%,17%)]"><X size={16} /></button>
            </div>
            <div className="bg-[hsl(216,33%,97%)] rounded-lg p-3 mb-4">
              <p className="text-sm font-medium text-[hsl(215,28%,17%)]">{product.name}</p>
              <p className="text-xs text-[hsl(215,15%,55%)]">{product.category} · £{Number(product.price).toFixed(2)}/unit</p>
              <p className="text-xs text-[hsl(215,15%,55%)] mt-0.5">{product.stock} in stock</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Quantity *</label>
                <input type="number" min="1" max={product.stock} value={quantity} onChange={e => setQuantity(e.target.value)} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
              </div>
              <div>
                <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Specifications (optional)</label>
                <textarea value={specifications} onChange={e => setSpecifications(e.target.value)} rows={2} placeholder="Any special requirements..." className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)] resize-none" />
              </div>
              <div className="bg-[hsl(199,89%,97%)] rounded-md p-2.5 text-xs text-[hsl(199,89%,30%)]">
                Estimated total: <strong>£{(Number(product.price) * (parseInt(quantity) || 1)).toFixed(2)}</strong>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="flex-1 border border-[hsl(215,20%,88%)] text-[hsl(215,28%,30%)] rounded-md py-2 text-sm hover:bg-[hsl(215,20%,96%)] transition-colors">Cancel</button>
                <button type="submit" disabled={createOrder.isPending} className="flex-1 bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50">
                  {createOrder.isPending ? "Placing..." : "Place Order"}
                </button>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

export default function ClientProducts() {
  const [search, setSearch] = useState("");
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const { data: products, isLoading } = useListProducts({ search: search || undefined, status: "active" });

  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Products</h1>
          <p className="text-sm text-[hsl(215,15%,50%)]">Browse and order available products</p>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-3 mb-4">
          <div className="relative w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(215,15%,55%)]" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full border border-[hsl(215,20%,88%)] rounded-md pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            [...Array(6)].map((_, i) => <div key={i} className="h-36 bg-white rounded-lg border border-[hsl(215,20%,90%)] animate-pulse" />)
          ) : products?.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-[hsl(215,28%,17%)] truncate">{product.name}</h3>
                  <p className="text-[11px] text-[hsl(215,15%,55%)]">{product.category}</p>
                </div>
                <span className="text-sm font-bold text-[hsl(199,89%,35%)] ml-2">£{Number(product.price).toFixed(2)}</span>
              </div>
              {product.description && <p className="text-xs text-[hsl(215,15%,50%)] mb-3 line-clamp-2">{product.description}</p>}
              <div className="flex items-center justify-between">
                <span className={`text-xs ${product.stock < 10 ? "text-amber-600" : "text-emerald-600"}`}>
                  {product.stock} in stock
                </span>
                <button
                  onClick={() => setOrderProduct(product as Product)}
                  disabled={product.stock === 0}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-[hsl(199,89%,40%)] text-white rounded-md hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={12} /> Order
                </button>
              </div>
            </motion.div>
          ))}
          {!isLoading && !products?.length && (
            <div className="col-span-3 bg-white rounded-lg border border-[hsl(215,20%,90%)] p-8 text-center text-[hsl(215,15%,55%)] text-sm">
              No products found
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {orderProduct && <OrderModal product={orderProduct} onClose={() => setOrderProduct(null)} />}
      </AnimatePresence>
    </AppLayout>
  );
}
