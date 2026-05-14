import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { useListFeedback, useUpdateFeedback, getListFeedbackQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { X, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  reviewed: "bg-blue-50 text-blue-700 border border-blue-200",
  resolved: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

type FeedbackItem = {
  id: number;
  clientName?: string | null;
  productName?: string | null;
  rating: number;
  comment: string;
  status: string;
  adminResponse?: string | null;
  createdAt: string | Date;
};

function RespondModal({ fb, onClose }: { fb: FeedbackItem; onClose: () => void }) {
  const qc = useQueryClient();
  const updateMutation = useUpdateFeedback();
  const [response, setResponse] = useState(fb.adminResponse ?? "");
  const [status, setStatus] = useState(fb.status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateMutation.mutateAsync({ id: fb.id, data: { status: status as never, adminResponse: response } });
    qc.invalidateQueries({ queryKey: getListFeedbackQueryKey() });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-[hsl(215,20%,88%)] shadow-xl w-full max-w-lg p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[hsl(215,28%,17%)]">Respond to Feedback</h2>
          <button onClick={onClose} className="text-[hsl(215,15%,55%)] hover:text-[hsl(215,28%,17%)]"><X size={16} /></button>
        </div>
        <div className="bg-[hsl(216,33%,97%)] rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-[hsl(215,28%,17%)]">{fb.clientName ?? "Client"}</span>
            <div className="flex">
              {[1,2,3,4,5].map(s => (
                <span key={s} className={`text-sm ${s <= fb.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
              ))}
            </div>
          </div>
          {fb.productName && <p className="text-xs text-[hsl(215,15%,55%)] mb-1">{fb.productName}</p>}
          <p className="text-sm text-[hsl(215,15%,40%)]">{fb.comment}</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]">
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Admin Response</label>
            <textarea value={response} onChange={e => setResponse(e.target.value)} rows={3} placeholder="Write your response..." className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)] resize-none" />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 border border-[hsl(215,20%,88%)] text-[hsl(215,28%,30%)] rounded-md py-2 text-sm hover:bg-[hsl(215,20%,96%)] transition-colors">Cancel</button>
            <button type="submit" disabled={updateMutation.isPending} className="flex-1 bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50">
              {updateMutation.isPending ? "Saving..." : "Save Response"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminFeedback() {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [selectedFb, setSelectedFb] = useState<FeedbackItem | null>(null);
  const { data: feedback, isLoading } = useListFeedback({ status: statusFilter as never || undefined });

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Feedback</h1>
            <p className="text-sm text-[hsl(215,15%,50%)]">{feedback?.length ?? 0} entries</p>
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-[hsl(215,20%,88%)] rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]">
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-white rounded-lg border border-[hsl(215,20%,90%)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {feedback?.map((fb) => (
              <motion.div
                key={fb.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-[hsl(215,28%,17%)]">{fb.clientName ?? "Client"}</span>
                      <div className="flex">
                        {[1,2,3,4,5].map(s => (
                          <span key={s} className={`text-xs ${s <= fb.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
                        ))}
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${STATUS_STYLES[fb.status] ?? ""}`}>
                        {fb.status}
                      </span>
                    </div>
                    {fb.productName && <p className="text-xs text-[hsl(215,15%,55%)] mb-1">{fb.productName}</p>}
                    <p className="text-sm text-[hsl(215,15%,40%)] mb-2">{fb.comment}</p>
                    {fb.adminResponse && (
                      <div className="bg-[hsl(199,89%,97%)] border border-[hsl(199,89%,88%)] rounded-md px-3 py-2">
                        <div className="flex items-center gap-1 mb-0.5">
                          <MessageSquare size={11} className="text-[hsl(199,89%,40%)]" />
                          <span className="text-[11px] font-medium text-[hsl(199,89%,40%)]">Admin response</span>
                        </div>
                        <p className="text-xs text-[hsl(215,15%,40%)]">{fb.adminResponse}</p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedFb(fb as FeedbackItem)}
                    className="flex-shrink-0 text-xs px-3 py-1.5 border border-[hsl(215,20%,88%)] rounded-md text-[hsl(215,28%,30%)] hover:border-[hsl(199,89%,40%)] hover:text-[hsl(199,89%,40%)] transition-colors"
                  >
                    Respond
                  </button>
                </div>
              </motion.div>
            ))}
            {!feedback?.length && (
              <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] p-8 text-center text-[hsl(215,15%,55%)] text-sm">
                No feedback found
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedFb && <RespondModal fb={selectedFb} onClose={() => setSelectedFb(null)} />}
      </AnimatePresence>
    </AppLayout>
  );
}
