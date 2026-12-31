import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CalendarClock, Megaphone, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../../lib/http";

const ParentDashboard = () => {
  const [selectedId, setSelectedId] = useState("");
  const { data: children = [] } = useQuery({
    queryKey: ["parent-children"],
    queryFn: () => api.get("/api/v1/parent/children").then((r) => r.data.children || []),
  });

  const approved = children.filter((c) => c.status === "approved" && c.student);

  useEffect(() => {
    if (approved.length > 0 && !selectedId) setSelectedId(approved[0].student._id);
  }, [approved, selectedId]);

  const { data: summary } = useQuery({
    queryKey: ["parent-summary", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => api.get(`/api/v1/parent/children/${selectedId}/summary`).then((r) => r.data),
  });

  const attendance = summary?.attendance || [];
  const totalHeld = attendance.reduce((s, r) => s + r.totalClasses, 0);
  const totalAtt = attendance.reduce((s, r) => s + r.attendedClasses, 0);
  const overall = totalHeld > 0 ? Math.round((totalAtt / totalHeld) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-900">
            <Users size={22} className="text-brand-500" /> School Parent Portal
          </h1>
          <p className="text-sm text-slate-500">Read-only monitoring for verified linked children</p>
        </div>
        {approved.length > 0 && (
          <select className="erp-input w-auto min-w-[220px]" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {approved.map((c) => (
              <option key={c.student._id} value={c.student._id}>
                {c.student.name} ({c.student.classLevel || "Student"})
              </option>
            ))}
          </select>
        )}
      </div>

      {approved.length === 0 ? (
        <div className="erp-card flex items-start gap-3 border-amber-200 bg-amber-50">
          <AlertCircle size={20} className="mt-0.5 text-amber-600" />
          <div>
            <h2 className="font-bold text-amber-900">Awaiting School Admin Approval</h2>
            <p className="text-sm text-amber-800">
              Your OTP verification succeeded. For student safety, the school administrator must approve your link before records are visible.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="erp-card">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Child Profile</div>
              <div className="mt-1 text-lg font-bold text-brand-900">{summary?.child?.name}</div>
              <div className="text-xs text-slate-500">ID: {summary?.child?.externalId} • {summary?.child?.classLevel} {summary?.child?.section}</div>
            </div>
            <div className="erp-card">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overall Attendance</div>
              <div className="mt-1 text-3xl font-extrabold text-brand-600">{overall}%</div>
              <div className="text-xs text-slate-500">{totalAtt}/{totalHeld} classes attended</div>
            </div>
            <div className="erp-card">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">School Notices</div>
              <div className="mt-1 text-3xl font-extrabold text-brand-800">{(summary?.notices || []).length}</div>
              <div className="text-xs text-slate-500">Latest announcements</div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="erp-card">
              <h2 className="mb-3 text-base font-bold text-brand-900">Subject-wise Attendance</h2>
              {attendance.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No attendance recorded yet.</p>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendance.map((a) => ({ subject: a.subject, percent: a.stats?.percentage || 0 }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2efed" />
                      <XAxis dataKey="subject" stroke="#64748b" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="#64748b" fontSize={12} />
                      <Tooltip contentStyle={{ background: "#fff", border: "1px solid #b0ebe3", borderRadius: 12 }} />
                      <Bar dataKey="percent" fill="#0f9a95" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="erp-card space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-brand-900">
                <CalendarClock size={17} className="text-brand-500" /> Upcoming Classes &amp; Notices
              </h2>
              {(summary?.lectures || []).slice(0, 3).map((l) => (
                <div key={l._id} className="rounded-xl bg-brand-50/70 p-3 text-sm">
                  <div className="font-semibold text-brand-900">{l.subject}</div>
                  <div className="text-xs text-slate-600">{l.date} • {l.startTime}–{l.endTime} • Room {l.room}</div>
                </div>
              ))}
              {(summary?.notices || []).slice(0, 3).map((n) => (
                <div key={n._id} className="flex items-start gap-2 border-t border-slate-100 pt-2 text-sm">
                  <Megaphone size={14} className="mt-1 text-brand-500" />
                  <div><div className="font-semibold text-slate-900">{n.title}</div><div className="text-xs text-slate-500">{n.body}</div></div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ParentDashboard;
