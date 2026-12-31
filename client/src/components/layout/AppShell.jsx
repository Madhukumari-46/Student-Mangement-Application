import React, { useState } from "react";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../../lib/http";
import { useAuthStore } from "../../store/authStore";
import Sidebar from "./Sidebar";

const AppShell = ({ children, notificationControls }) => {
  const [open, setOpen] = useState(false);
  const { user, institution, clearSession } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/v1/auth/logout");
    } catch {
      // Clear local session even if cookie expired.
    }
    clearSession();
    toast.success("Signed out of InstiFlow");
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#f4f9f8] text-slate-900">
      <Sidebar
        user={user}
        institution={institution}
        open={open}
        onClose={() => setOpen(false)}
        onLogout={handleLogout}
        notificationPermission={notificationControls?.permission}
        onEnableNotifications={notificationControls?.enableNotifications}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#dceae8] bg-white/90 px-4 py-3 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-brand-50 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div className="hidden sm:flex sm:items-center sm:gap-2">
              <span className="erp-badge">
                {user?.externalId ? `ID: ${user.externalId}` : "Verified Session"}
              </span>
              {institution?.academicSession && (
                <span className="text-xs font-medium text-slate-500">
                  Session {institution.academicSession}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-semibold text-brand-900">{user?.name}</div>
              <div className="text-xs capitalize text-slate-500">
                {user?.staffType?.replace(/_/g, " ") || user?.role}
              </div>
            </div>
            <img
              src={user?.avatar?.url || "/instiflow-logo.jpg"}
              alt="avatar"
              className="h-9 w-9 rounded-full border-2 border-brand-200 object-cover"
            />
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
