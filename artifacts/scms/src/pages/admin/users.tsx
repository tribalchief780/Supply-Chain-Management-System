import { useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { useListUsers, useCreateUser, useDeleteUser, getListUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ROLE_STYLES: Record<string, string> = {
  admin: "bg-amber-50 text-amber-700 border border-amber-200",
  dealer: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  client: "bg-sky-50 text-sky-700 border border-sky-200",
};

function CreateUserModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const createMutation = useCreateUser();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "client", phone: "", company: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMutation.mutateAsync({
      data: {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role as "admin" | "dealer" | "client",
        phone: form.phone || undefined,
        company: form.company || undefined,
      },
    });
    qc.invalidateQueries({ queryKey: getListUsersQueryKey() });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl border border-[hsl(215,20%,88%)] shadow-xl w-full max-w-md p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-[hsl(215,28%,17%)]">Add User</h2>
          <button onClick={onClose} className="text-[hsl(215,15%,55%)] hover:text-[hsl(215,28%,17%)]"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Full Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Email *</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Password *</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Role *</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]">
                <option value="client">Client</option>
                <option value="dealer">Dealer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Phone</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
            <div>
              <label className="text-xs text-[hsl(215,15%,50%)] mb-1 block">Company</label>
              <input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} className="w-full border border-[hsl(215,20%,88%)] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)] focus:ring-1 focus:ring-[hsl(199,89%,40%)]" />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-[hsl(215,20%,88%)] text-[hsl(215,28%,30%)] rounded-md py-2 text-sm hover:bg-[hsl(215,20%,96%)] transition-colors">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="flex-1 bg-[hsl(199,89%,40%)] text-white rounded-md py-2 text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors disabled:opacity-50">
              {createMutation.isPending ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [showModal, setShowModal] = useState(false);
  const qc = useQueryClient();
  const { data: users, isLoading } = useListUsers({ role: roleFilter as never || undefined });
  const deleteMutation = useDeleteUser();

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this user?")) return;
    await deleteMutation.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: getListUsersQueryKey() });
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[hsl(215,28%,17%)]">Users</h1>
            <p className="text-sm text-[hsl(215,15%,50%)]">{users?.length ?? 0} users</p>
          </div>
          <div className="flex items-center gap-2">
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="border border-[hsl(215,20%,88%)] rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-[hsl(199,89%,40%)]">
              <option value="">All roles</option>
              <option value="admin">Admin</option>
              <option value="dealer">Dealer</option>
              <option value="client">Client</option>
            </select>
            <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 bg-[hsl(199,89%,40%)] text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-[hsl(199,89%,36%)] transition-colors">
              <Plus size={14} /> Add User
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(215,20%,90%)] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[hsl(216,33%,97%)] border-b border-[hsl(215,20%,90%)]">
              <tr>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Name</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Email</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Company</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Role</th>
                <th className="text-left text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Joined</th>
                <th className="text-right text-[11px] font-medium text-[hsl(215,15%,50%)] px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-b border-[hsl(215,20%,95%)]">
                    {[...Array(6)].map((__, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}
                  </tr>
                ))
              ) : users?.map((user) => (
                <tr key={user.id} className="border-b border-[hsl(215,20%,95%)] last:border-0 hover:bg-[hsl(216,33%,98%)] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-[hsl(199,89%,48%)] flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-semibold">{user.name.charAt(0)}</span>
                      </div>
                      <span className="font-medium text-[hsl(215,28%,17%)]">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[hsl(215,15%,45%)]">{user.email}</td>
                  <td className="px-4 py-3 text-[hsl(215,15%,45%)]">{user.company ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${ROLE_STYLES[user.role] ?? ""}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[hsl(215,15%,50%)] text-xs">{new Date(user.createdAt).toLocaleDateString("en-GB")}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(user.id)} className="text-[hsl(215,15%,55%)] hover:text-red-500 p-1 transition-colors"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && <CreateUserModal onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </AppLayout>
  );
}
