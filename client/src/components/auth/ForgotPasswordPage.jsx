import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../lib/http";
import BrandLogo from "../layout/BrandLogo";

const ForgotPasswordPage = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/forgot-password", { email });
      toast.success(data.message);
      if (data.devOtp) toast.info(`Dev OTP: ${data.devOtp}`, { duration: 15000 });
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to request OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/reset-password", {
        email,
        otp,
        newPassword,
      });
      toast.success(data.message);
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f9f8] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#dceae8] bg-white p-8 shadow-lg">
        <div className="mb-6">
          <BrandLogo size="md" showTagline />
        </div>
        <div className="mb-2 flex items-center gap-2 text-brand-600">
          <KeyRound size={20} />
          <h1 className="text-xl font-extrabold text-brand-900">Reset Password via OTP</h1>
        </div>
        <p className="mb-5 text-xs text-slate-500">
          Secure 6-digit OTP reset for Students, Parents, Faculty, Staff &amp; Admins.
        </p>

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <input
              type="email"
              required
              className="erp-input"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" disabled={loading} className="erp-btn w-full">
              {loading ? "Sending OTP..." : "Send 6-Digit OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              required
              maxLength={6}
              className="erp-input text-center text-lg font-bold tracking-[0.4em]"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <input
              type="password"
              required
              minLength={8}
              className="erp-input"
              placeholder="New password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button type="submit" disabled={loading} className="erp-btn w-full">
              {loading ? "Resetting..." : "Verify OTP & Reset Password"}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-slate-500">
          <Link to="/login" className="font-semibold text-brand-600 no-underline hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
