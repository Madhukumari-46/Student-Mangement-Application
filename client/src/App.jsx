import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { api } from "./lib/http";
import { getDashboardPath, useAuthStore } from "./store/authStore";
import { useLectureNotifications } from "./hooks/useLectureNotifications";
import AppShell from "./components/layout/AppShell";
import RoleRoute from "./components/layout/RoleRoute";
import LoginPage from "./components/auth/LoginPage";
import RegisterPage from "./components/auth/RegisterPage";
import ForgotPasswordPage from "./components/auth/ForgotPasswordPage";
import StudentDashboard from "./components/dashboards/StudentDashboard";
import ParentDashboard from "./components/dashboards/ParentDashboard";
import FacultyDashboard from "./components/dashboards/FacultyDashboard";
import AdminDashboard from "./components/dashboards/AdminDashboard";
import DigitalIdCardPage from "./components/idcard/DigitalIdCardPage";
import VerifyIdPage from "./components/idcard/VerifyIdPage";
import NoticesPage from "./components/notices/NoticesPage";
import LecturesPage from "./components/lectures/LecturesPage";
import AttendancePage from "./components/attendance/AttendancePage";
import Home from "./components/Home";
import Profile from "./components/Profile";

const ShellWrap = ({ notificationControls, roles, children }) => (
  <RoleRoute allowedRoles={roles}>
    <AppShell notificationControls={notificationControls}>{children}</AppShell>
  </RoleRoute>
);

const App = () => {
  const { isAuthenticated, user, setSession, clearSession } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState("Tasks");
  const notificationControls = useLectureNotifications(isAuthenticated);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const { data } = await api.get("/api/v1/user/me");
        let institution = null;
        try {
          const instRes = await api.get("/api/v1/institution/me");
          institution = instRes.data.institution;
        } catch {
          institution = null;
        }
        setSession(data.user, institution);
      } catch {
        clearSession();
      }
    };
    loadSession();
  }, [setSession, clearSession]);

  const homeRedirect = isAuthenticated ? getDashboardPath(user?.role) : "/login";

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to={homeRedirect} replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-id/:token" element={<VerifyIdPage />} />

        <Route path="/student" element={<ShellWrap notificationControls={notificationControls} roles={["student"]}><StudentDashboard /></ShellWrap>} />
        <Route path="/parent" element={<ShellWrap notificationControls={notificationControls} roles={["parent"]}><ParentDashboard /></ShellWrap>} />
        <Route path="/faculty" element={<ShellWrap notificationControls={notificationControls} roles={["teacher"]}><FacultyDashboard /></ShellWrap>} />
        <Route path="/admin" element={<ShellWrap notificationControls={notificationControls} roles={["admin", "staff"]}><AdminDashboard /></ShellWrap>} />

        <Route path="/id-card" element={<ShellWrap notificationControls={notificationControls} roles={["student"]}><DigitalIdCardPage /></ShellWrap>} />
        <Route path="/notices" element={<ShellWrap notificationControls={notificationControls}><NoticesPage /></ShellWrap>} />
        <Route path="/lectures" element={<ShellWrap notificationControls={notificationControls} roles={["student", "teacher", "admin"]}><LecturesPage isAuthenticated={isAuthenticated} user={user} notificationControls={notificationControls} /></ShellWrap>} />
        <Route path="/attendance" element={<ShellWrap notificationControls={notificationControls} roles={["student", "teacher"]}><AttendancePage isAuthenticated={isAuthenticated} user={user} /></ShellWrap>} />
        <Route path="/tasks" element={<ShellWrap notificationControls={notificationControls} roles={["student", "teacher"]}><Home isAuthenticated={isAuthenticated} tasks={tasks} setTasks={setTasks} taskTitle={taskTitle} /></ShellWrap>} />
        <Route path="/profile" element={<ShellWrap notificationControls={notificationControls}><Profile user={user} isAuthenticated={isAuthenticated} /></ShellWrap>} />
        <Route path="*" element={<Navigate to={homeRedirect} replace />} />
      </Routes>
      <Toaster />
    </Router>
  );
};

export default App;
