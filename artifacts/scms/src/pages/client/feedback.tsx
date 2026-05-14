import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { useListFeedback, useCreateFeedback, useListOrders, getListFeedbackQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { Plus, X, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  reviewed: "bg-blue-50 text-blue-700 border border-blue-200",
  resolved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

function FeedbackModal({ clientId, onClose }: { clientId: number; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: orders } = useListOrders({ clientId });
  const createMutation = useCreateFeedback();
  const [form, setForm] = useState({ orderId: "", rating: 5, comment: "" });
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const deliveredOrder = orders?.find(o => o.id === parseInt(form.orderId));
    await createMutation.mutateAsync({
      data: {
        orderId: form.orderId ? parseInt(form.orderId) : undefined,
        productId: deliveredOrder?.productId,
        rating: form.rating,
        comment: form.comment,
      },
    });
    qc.invalidateQueries({ queryKey: getListFeedbackQueryKey() });
    setDone(true);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-[hsl(215,20%,88%)] shadow-xl w-full max-w-md p-5"
      >
        {done ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
              <MessageSquare size={20} className="text-emerald-500" />
            </div>
            <h2 className="text-base font-semibold text-[hsl(215,28%,17%)] mb-1">Feedback Submitted!</h2>
            <p className="text-sm text-[hsl(215,15%,55%)]">Thank you for your feedback. Our team will review it shortly.</p>
            <button onClick={onClose} className="mt-4 w-full bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors">Done</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-[hsl(215,28%,17%)]">Submit Feedback</h2>
              <button onClick={onClose} className="text-[hsl(215,15%,55%)] hover:text-[hsl(215,28%,17%)]"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Related Order (optional)</label>
                <select value={form.orderId} onChange={e => setForm(f => ({ ...f, orderId: e.target.value }))} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]">
                  <option value="">General feedback</option>
                  {orders?.filter(o => o.status === "delivered").map(o => (
                    <option key={o.id} value={o.id}>Order #{o.id} — {o.productName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-[hsl(215,15%,50%)] mb-1.5 block">Rating *</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} type="button" onClick={() => setForm(f => ({ ...f, rating: s }))} className={`text-2xl transition-transform hover:scale-110 ${s <= form.rating ? "text-amber-400" : "text-gray-200"}`}>★</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Comment *</label>
                <textarea value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} required rows={3} placeholder="Share your experience..." className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)] resize-none" />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={onClose} className="flex-1 border border-[hsl(215,20%,88%)] text-[hsl(215,28%,30%)] rounded-md py-2 text-sm hover:bg-[hsl(215,20%,96%)] transition-colors">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="flex-1 bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50">
                  {createMutation.isPending ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

export default function ClientFeedback() {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const { data: feedback, isLoading } = useListFeedback({ clientId: user?.id });

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">My Feedback</h1>
            <p className="text-sm text-[hsl(215,15%,50%)]">{feedback?.length ?? 0} submissions</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 bg-[hsl(199,89%,40%)] text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors">
            <Plus size={14} /> Submit Feedback
          </button>
        </div>

        <div className="space-y-3">
          {isLoading ? (
            [...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white rounded-lg border border-[hsl(215,20%,90%)] animate-pulse" />)
          ) : feedback?.map((fb) => (
            <motion.div
              key={fb.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {fb.productName && <span className="text-xs font-medium text-[hsl(215,28%,17%)]">{fb.productName}</span>}
                    <div className="flex">
                      {[1,2,3,4,5].map(s => (
                        <span key={s} className={`text-xs ${s <= fb.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
                      ))}
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[fb.status] ?? ""}`}>
                      {fb.status}
                    </span>
                  </div>
                  <p className="text-sm text-[hsl(215,15%,40%)] mb-2">{fb.comment}</p>
                  {fb.adminResponse && (
                    <div className="bg-[hsl(199,89%,97%)] border border-[hsl(199,89%,88%)] rounded-md px-3 py-2">
                      <p className="text-[11px] font-medium text-[hsl(199,89%,40%)] mb-0.5">Admin response:</p>
                      <p className="text-xs text-[hsl(215,15%,40%)]">{fb.adminResponse}</p>
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-[hsl(215,15%,55%)] flex-shrink-0">{new Date(fb.createdAt).toLocaleDateString("en-GB")}</p>
              </div>
            </motion.div>
          ))}
          {!isLoading && !feedback?.length && (
            <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-8 text-center text-[hsl(215,15%,55%)] text-sm">
              No feedback submitted yet
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showModal && <FeedbackModal clientId={user?.id ?? 0} onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </AppLayout>
  );
}
