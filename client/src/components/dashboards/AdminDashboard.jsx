import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Plus, ShieldCheck, UserX } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { api } from "../../lib/http";
import { useAuthStore } from "../../store/authStore";

const AdminDashboard = () => {
  const { institution } = useAuthStore();
  const qc = useQueryClient();
  const [rosterForm, setRosterForm] = useState({ recordType: "student", externalId: "", fullName: "", email: "", classLevel: "" });

  const { data: stats } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => api.get("/api/v1/admin/overview").then((r) => r.data.stats),
  });
  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => api.get("/api/v1/admin/users").then((r) => r.data.users || []),
  });
  const { data: links = [] } = useQuery({
    queryKey: ["admin-parent-links"],
    queryFn: () => api.get("/api/v1/admin/parent-links").then((r) => r.data.links || []),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-overview"] });
    qc.invalidateQueries({ queryKey: ["admin-users"] });
    qc.invalidateQueries({ queryKey: ["admin-parent-links"] });
  };

  const addRoster = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/api/v1/institution/roster", rosterForm);
      toast.success(data.message);
      setRosterForm({ recordType: "student", externalId: "", fullName: "", email: "", classLevel: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add ID");
    }
  };

  const toggleUser = async (id, isActive) => {
    try {
      const { data } = await api.patch(`/api/v1/admin/users/${id}/status`, { isActive });
      toast.success(data.message);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const decideLink = async (id, status) => {
    try {
      const { data } = await api.patch(`/api/v1/admin/parent-links/${id}`, { status });
      toast.success(data.message);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const chartData = [
    { name: "Students", count: stats?.students || 0 },
    { name: "Faculty", count: stats?.teachers || 0 },
    { name: "Parents", count: stats?.parents || 0 },
    { name: "Staff", count: stats?.staff || 0 },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-900">
          <ShieldCheck size={22} className="text-brand-500" /> Admin Control Center
        </h1>
        <p className="text-sm text-slate-500">
          {institution?.name || "InstiFlow"} ({institution?.code || "TENANT"}) • Isolated institution management
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="erp-card"><div className="text-xs font-semibold uppercase text-slate-500">Students</div><div className="text-3xl font-extrabold text-brand-600">{stats?.students || 0}</div></div>
        <div className="erp-card"><div className="text-xs font-semibold uppercase text-slate-500">Faculty</div><div className="text-3xl font-extrabold text-brand-800">{stats?.teachers || 0}</div></div>
        <div className="erp-card"><div className="text-xs font-semibold uppercase text-slate-500">Pending Parents</div><div className="text-3xl font-extrabold text-amber-600">{stats?.pendingLinks || 0}</div></div>
        <div className="erp-card"><div className="text-xs font-semibold uppercase text-slate-500">Lectures / Notices</div><div className="text-3xl font-extrabold text-cyan-700">{stats?.lectures || 0}/{stats?.notices || 0}</div></div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="erp-card">
          <h2 className="mb-3 text-base font-bold text-brand-900">Issue Verified Roster ID</h2>
          <form onSubmit={addRoster} className="grid gap-2.5 sm:grid-cols-2">
            <select className="erp-input" value={rosterForm.recordType} onChange={(e) => setRosterForm((p) => ({ ...p, recordType: e.target.value }))}>
              <option value="student">Student ID</option>
              <option value="faculty">Faculty ID</option>
              <option value="admin">Admin ID</option>
            </select>
            <input required placeholder="ID (e.g. STU-102)" className="erp-input" value={rosterForm.externalId} onChange={(e) => setRosterForm((p) => ({ ...p, externalId: e.target.value }))} />
            <input required placeholder="Full Name" className="erp-input" value={rosterForm.fullName} onChange={(e) => setRosterForm((p) => ({ ...p, fullName: e.target.value }))} />
            <input required type="email" placeholder="Official Email" className="erp-input" value={rosterForm.email} onChange={(e) => setRosterForm((p) => ({ ...p, email: e.target.value }))} />
            <input placeholder="Class / Department" className="erp-input sm:col-span-2" value={rosterForm.classLevel} onChange={(e) => setRosterForm((p) => ({ ...p, classLevel: e.target.value }))} />
            <button type="submit" className="erp-btn sm:col-span-2"><Plus size={16} /> Add to Roster</button>
          </form>
        </div>

        <div className="erp-card">
          <h2 className="mb-3 text-base font-bold text-brand-900">Institution Population</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2efed" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #b0ebe3", borderRadius: 12 }} />
                <Bar dataKey="count" fill="#0f9a95" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {links.length > 0 && (
        <div className="erp-card">
          <h2 className="mb-3 text-base font-bold text-brand-900">School Parent–Child Verification Links</h2>
          {links.map((l) => (
            <div key={l._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-2.5 text-sm last:border-0">
              <div><strong>{l.parent?.name}</strong> → {l.student?.name} ({l.student?.externalId}) <span className="erp-badge ml-2 uppercase">{l.status}</span></div>
              <div className="flex gap-2">
                {l.status !== "approved" && <button onClick={() => decideLink(l._id, "approved")} className="erp-btn py-1.5 text-xs"><CheckCircle2 size={14} /> Approve</button>}
                {l.status !== "revoked" && <button onClick={() => decideLink(l._id, "revoked")} className="erp-btn-secondary py-1.5 text-xs"><UserX size={14} /> Revoke</button>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="erp-card overflow-x-auto">
        <h2 className="mb-3 text-base font-bold text-brand-900">Institution Users ({users.length})</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th className="text-right">Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b border-slate-100 last:border-0">
                <td className="py-2.5 font-semibold text-slate-900">{u.name}</td>
                <td className="text-slate-500">{u.email}</td>
                <td className="capitalize text-slate-700">{u.role}</td>
                <td>{u.isActive !== false ? <span className="font-medium text-brand-600">Active</span> : <span className="font-medium text-rose-600">Inactive</span>}</td>
                <td className="text-right">
                  <button onClick={() => toggleUser(u._id, u.isActive === false)} className="text-xs font-semibold text-brand-600 hover:underline">
                    {u.isActive !== false ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
