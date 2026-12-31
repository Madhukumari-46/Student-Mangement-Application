import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CalendarClock, CheckSquare, Megaphone, Users } from "lucide-react";
import { api } from "../../lib/http";
import { useAuthStore } from "../../store/authStore";

const FacultyDashboard = () => {
  const { user, institution } = useAuthStore();
  const { data: students = [] } = useQuery({
    queryKey: ["faculty-students"],
    queryFn: () => api.get("/api/v1/user/students").then((r) => r.data.students || []),
  });
  const { data: lectures = [] } = useQuery({
    queryKey: ["lectures-all"],
    queryFn: () => api.get("/api/v1/lecture/all").then((r) => r.data.lectures || []),
  });
  const { data: notices = [] } = useQuery({
    queryKey: ["notices-all"],
    queryFn: () => api.get("/api/v1/notice/all").then((r) => r.data.notices || []),
  });

  const myLectures = lectures.filter((l) => l.createdBy === user?._id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-900">Faculty Dashboard</h1>
          <p className="text-sm text-slate-500">
            {user?.name} • {institution?.name || "InstiFlow"} {user?.department ? `• ${user.department}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/lectures" className="erp-btn no-underline">
            <CalendarClock size={16} /> Schedule Lecture
          </Link>
          <Link to="/attendance" className="erp-btn-secondary no-underline">
            <CheckSquare size={16} /> Mark Attendance
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="erp-card">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Users size={14} className="text-brand-500" /> Students
          </div>
          <div className="mt-1 text-3xl font-extrabold text-brand-600">{students.length}</div>
        </div>
        <div className="erp-card">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <CalendarClock size={14} className="text-brand-500" /> My Lectures
          </div>
          <div className="mt-1 text-3xl font-extrabold text-brand-800">{myLectures.length}</div>
        </div>
        <div className="erp-card">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Megaphone size={14} className="text-brand-500" /> Active Notices
          </div>
          <div className="mt-1 text-3xl font-extrabold text-cyan-700">{notices.length}</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="erp-card">
          <h2 className="mb-3 text-base font-bold text-brand-900">My Scheduled Lectures</h2>
          {myLectures.length === 0 ? (
            <p className="text-sm text-slate-500">No lectures scheduled by you yet.</p>
          ) : (
            myLectures.slice(0, 6).map((l) => (
              <div key={l._id} className="flex items-center justify-between border-b border-slate-100 py-2.5 text-sm last:border-0">
                <div><div className="font-semibold text-slate-900">{l.subject}</div><div className="text-xs text-slate-500">Room {l.room} • Alert {l.notifyBeforeMinutes}m before</div></div>
                <div className="text-right text-xs font-medium text-brand-700">{l.date} • {l.startTime}–{l.endTime}</div>
              </div>
            ))
          )}
        </div>
        <div className="erp-card">
          <h2 className="mb-3 text-base font-bold text-brand-900">Students Directory</h2>
          {students.length === 0 ? (
            <p className="text-sm text-slate-500">No registered students in this institution yet.</p>
          ) : (
            students.slice(0, 8).map((s) => (
              <div key={s._id} className="flex items-center justify-between border-b border-slate-100 py-2.5 text-sm last:border-0">
                <div><div className="font-semibold text-slate-900">{s.name}</div><div className="text-xs text-slate-500">{s.email}</div></div>
                <span className="erp-badge">{s.externalId || s.classLevel || "Student"}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyDashboard;
