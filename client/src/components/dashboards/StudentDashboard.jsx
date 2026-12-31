import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AlertTriangle, CalendarClock, CheckSquare, CreditCard, Megaphone } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../../lib/http";
import { useAuthStore } from "../../store/authStore";

const StudentDashboard = () => {
  const { user, institution } = useAuthStore();
  const { data: attData } = useQuery({
    queryKey: ["attendance-me"],
    queryFn: () => api.get("/api/v1/attendance/me").then((r) => r.data.attendance || []),
  });
  const { data: lecData } = useQuery({
    queryKey: ["lectures-all"],
    queryFn: () => api.get("/api/v1/lecture/all").then((r) => r.data.lectures || []),
  });
  const { data: notices } = useQuery({
    queryKey: ["notices-all"],
    queryFn: () => api.get("/api/v1/notice/all").then((r) => r.data.notices || []),
  });

  const records = attData || [];
  const totalHeld = records.reduce((s, r) => s + r.totalClasses, 0);
  const totalAttended = records.reduce((s, r) => s + r.attendedClasses, 0);
  const overall = totalHeld > 0 ? Math.round((totalAttended / totalHeld) * 100) : 0;
  const weakSubjects = records.filter((r) => r.stats?.status === "below-target");
  const chartData = records.map((r) => ({ subject: r.subject.slice(0, 10), percent: r.stats?.percentage || 0 }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500">
            {institution?.name || "InstiFlow Student Portal"} • {user?.classLevel || user?.department || "Academic Overview"}{" "}
            {user?.semester ? `• ${user.semester}` : ""}
          </p>
        </div>
        <Link to="/id-card" className="erp-btn no-underline">
          <CreditCard size={16} /> View Digital ID
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="erp-card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Overall Attendance</div>
          <div className="mt-1 text-3xl font-extrabold text-brand-600">{overall}%</div>
          <div className="text-xs text-slate-500">{totalAttended}/{totalHeld} classes attended</div>
        </div>
        <div className="erp-card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Below Target</div>
          <div className="mt-1 text-3xl font-extrabold text-amber-600">{weakSubjects.length}</div>
          <div className="text-xs text-slate-500">Subjects needing focus</div>
        </div>
        <div className="erp-card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Scheduled Lectures</div>
          <div className="mt-1 text-3xl font-extrabold text-brand-800">{(lecData || []).length}</div>
          <Link to="/lectures" className="text-xs font-semibold text-brand-600 no-underline hover:underline">Open schedule →</Link>
        </div>
        <div className="erp-card">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Campus Notices</div>
          <div className="mt-1 text-3xl font-extrabold text-cyan-700">{(notices || []).length}</div>
          <Link to="/notices" className="text-xs font-semibold text-brand-600 no-underline hover:underline">Read notices →</Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="erp-card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-brand-900">
              <CheckSquare size={17} className="text-brand-500" /> Subject Attendance Intelligence
            </h2>
            <Link to="/attendance" className="text-xs font-semibold text-brand-600 no-underline hover:underline">Manage</Link>
          </div>
          {chartData.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">Add subjects in Attendance to view live analytics.</p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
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

        <div className="erp-card">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-brand-900">
            <AlertTriangle size={17} className="text-amber-500" /> Focus Areas
          </h2>
          {weakSubjects.length === 0 ? (
            <div className="rounded-xl bg-brand-50 p-3 text-sm font-medium text-brand-800 ring-1 ring-brand-100">
              Great work! All tracked subjects are on target.
            </div>
          ) : (
            <ul className="space-y-2 text-sm">
              {weakSubjects.map((s) => (
                <li key={s._id} className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="font-semibold text-amber-900">{s.subject} ({s.stats.percentage}%)</div>
                  <div className="text-xs text-amber-800">Attend next {s.stats.classesNeeded} classes to hit {s.targetPercentage}%.</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="erp-card">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-brand-900">
            <CalendarClock size={17} className="text-brand-500" /> Upcoming Lectures
          </h2>
          {(lecData || []).length === 0 ? (
            <p className="text-sm text-slate-500">No lectures scheduled yet.</p>
          ) : (
            (lecData || []).slice(0, 4).map((l) => (
              <div key={l._id} className="flex items-center justify-between border-b border-slate-100 py-2.5 text-sm last:border-0">
                <div><div className="font-semibold text-slate-900">{l.subject}</div><div className="text-xs text-slate-500">{l.teacherName} • {l.room}</div></div>
                <div className="text-right text-xs font-medium text-brand-700"><div>{l.date}</div><div>{l.startTime}–{l.endTime}</div></div>
              </div>
            ))
          )}
        </div>
        <div className="erp-card">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-brand-900">
            <Megaphone size={17} className="text-brand-500" /> Latest Notices
          </h2>
          {(notices || []).length === 0 ? (
            <p className="text-sm text-slate-500">No notices published yet.</p>
          ) : (
            (notices || []).slice(0, 4).map((n) => (
              <div key={n._id} className="border-b border-slate-100 py-2.5 text-sm last:border-0">
                <div className="font-semibold text-slate-900">{n.title}</div>
                <div className="truncate text-xs text-slate-500">{n.body}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
