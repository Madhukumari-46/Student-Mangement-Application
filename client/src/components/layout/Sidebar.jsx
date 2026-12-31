import React from "react";
import { NavLink } from "react-router-dom";
import {
  Bell,
  CalendarClock,
  CheckSquare,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import BrandLogo from "./BrandLogo";

const NAV_BY_ROLE = {
  student: [
    { to: "/student", label: "Dashboard", icon: LayoutDashboard },
    { to: "/lectures", label: "Lectures", icon: CalendarClock },
    { to: "/attendance", label: "Attendance", icon: CheckSquare },
    { to: "/id-card", label: "Digital ID", icon: CreditCard },
    { to: "/notices", label: "Notices", icon: Megaphone },
    { to: "/tasks", label: "My Tasks", icon: GraduationCap },
    { to: "/profile", label: "Profile", icon: User },
  ],
  parent: [
    { to: "/parent", label: "Parent Portal", icon: Users },
    { to: "/notices", label: "School Notices", icon: Megaphone },
    { to: "/profile", label: "Profile", icon: User },
  ],
  teacher: [
    { to: "/faculty", label: "Faculty Panel", icon: LayoutDashboard },
    { to: "/lectures", label: "Lectures", icon: CalendarClock },
    { to: "/attendance", label: "Attendance", icon: CheckSquare },
    { to: "/notices", label: "Notices", icon: Megaphone },
    { to: "/tasks", label: "Tasks", icon: GraduationCap },
    { to: "/profile", label: "Profile", icon: User },
  ],
  admin: [
    { to: "/admin", label: "Admin Panel", icon: ShieldCheck },
    { to: "/lectures", label: "Lectures", icon: CalendarClock },
    { to: "/notices", label: "Notices", icon: Megaphone },
    { to: "/profile", label: "Profile", icon: User },
  ],
  staff: [
    { to: "/admin", label: "Staff Panel", icon: ShieldCheck },
    { to: "/notices", label: "Notices", icon: Megaphone },
    { to: "/profile", label: "Profile", icon: User },
  ],
};

const Sidebar = ({
  user,
  institution,
  open,
  onClose,
  onLogout,
  notificationPermission,
  onEnableNotifications,
}) => {
  const items = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.student;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#dceae8] bg-white shadow-sm transition-transform lg:static lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#e6f1ef] px-4 py-4">
        <BrandLogo size="md" showTagline />
        <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden">
          <X size={18} />
        </button>
      </div>

      <div className="mx-3 mt-3 rounded-xl bg-brand-50 px-3 py-2 ring-1 ring-inset ring-brand-100">
        <div className="truncate text-xs font-bold text-brand-900">
          {institution?.name || "Multi-Tenant Campus"}
        </div>
        <div className="text-[11px] font-medium uppercase tracking-wider text-brand-600">
          {institution?.type || "Education"} • {user?.role}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium no-underline transition ${
                isActive
                  ? "bg-brand-500 text-white shadow-sm"
                  : "text-slate-600 hover:bg-brand-50 hover:text-brand-800"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-[#e6f1ef] p-3">
        <button
          onClick={onEnableNotifications}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            notificationPermission === "granted"
              ? "border-brand-200 bg-brand-50 text-brand-700"
              : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
          }`}
        >
          <Bell size={14} />
          {notificationPermission === "granted" ? "Lecture Alerts Active" : "Enable Push Alerts"}
        </button>
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
