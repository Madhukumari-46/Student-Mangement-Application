import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/http";
import { getDashboardPath, useAuthStore } from "../../store/authStore";
import BrandLogo from "../layout/BrandLogo";
import AuthShowcase from "./AuthShowcase";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user, setSession } = useAuthStore();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to={getDashboardPath(user?.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/login", { email, password });
      let institution = null;
      try {
        const instRes = await api.get("/api/v1/institution/me");
        institution = instRes.data.institution;
      } catch {
        institution = null;
      }
      setSession(data.user, institution);
      toast.success(data.message);
      navigate(data.redirectTo || getDashboardPath(data.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f4f9f8] lg:grid-cols-2">
      <AuthShowcase />
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#dceae8] bg-white p-8 shadow-lg">
          <div className="mb-6 lg:hidden">
            <BrandLogo size="lg" showTagline />
          </div>
          <h1 className="text-2xl font-extrabold text-brand-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to access your InstiFlow dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Institutional Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  className="erp-input pl-10"
                  placeholder="name@institution.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-brand-600 no-underline hover:text-brand-700 hover:underline"
                >
                  Forgot password? (OTP)
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  className="erp-input pl-10"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="erp-btn w-full">
              {loading ? "Signing in..." : "Sign In"} <ArrowRight size={16} />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to InstiFlow?{" "}
            <Link
              to="/register"
              className="font-semibold text-brand-600 no-underline hover:underline"
            >
              Verify ID &amp; Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
