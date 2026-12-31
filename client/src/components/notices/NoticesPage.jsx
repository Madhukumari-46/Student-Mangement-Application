import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/http";
import { useAuthStore } from "../../store/authStore";

const CATEGORIES = ["general", "examinations", "results", "holidays", "events", "fees", "scholarships", "admissions", "placements", "ptm"];

const NoticesPage = () => {
  const { user } = useAuthStore();
  const canPost = ["admin", "staff", "teacher"].includes(user?.role);
  const qc = useQueryClient();
  const [form, setForm] = useState({ title: "", body: "", category: "general", priority: "normal" });

  const { data: notices = [] } = useQuery({
    queryKey: ["notices-all"],
    queryFn: () => api.get("/api/v1/notice/all").then((r) => r.data.notices || []),
  });

  const handlePublish = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/api/v1/notice/post", form);
      toast.success(data.message);
      setForm({ title: "", body: "", category: "general", priority: "normal" });
      qc.invalidateQueries({ queryKey: ["notices-all"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to publish notice");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/v1/notice/${id}`);
      toast.success("Notice deleted");
      qc.invalidateQueries({ queryKey: ["notices-all"] });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete notice");
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-900">
        <Megaphone size={22} className="text-brand-500" /> Notices &amp; Events
      </h1>

      {canPost && (
        <form onSubmit={handlePublish} className="erp-card space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-3">
            <input required placeholder="Notice title" className="erp-input sm:col-span-2" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            <select className="erp-input capitalize" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <textarea required rows={2} placeholder="Announcement details..." className="erp-input" value={form.body} onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))} />
          <div className="flex items-center justify-between">
            <select className="erp-input w-36 capitalize" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
              <option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option>
            </select>
            <button type="submit" className="erp-btn"><Plus size={16} /> Publish Notice</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {notices.length === 0 ? (
          <div className="erp-card text-center text-sm text-slate-500">No notices published yet.</div>
        ) : (
          notices.map((n) => (
            <div key={n._id} className="erp-card flex items-start justify-between gap-3">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="erp-badge capitalize">{n.category}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-600">{n.priority}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{n.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{n.body}</p>
                <div className="mt-2 text-xs text-slate-400">By {n.createdBy?.name || "Admin"} • {new Date(n.createdAt).toLocaleDateString()}</div>
              </div>
              {canPost && (user?.role === "admin" || n.createdBy?._id === user?._id) && (
                <button onClick={() => handleDelete(n._id)} className="text-slate-400 hover:text-rose-600">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NoticesPage;
