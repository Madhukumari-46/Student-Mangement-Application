import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../../lib/http";
import { getDashboardPath, useAuthStore } from "../../store/authStore";
import BrandLogo from "../layout/BrandLogo";

const TABS = [
  { id: "student", label: "Student" },
  { id: "faculty", label: "Faculty" },
  { id: "parent", label: "School Parent" },
  { id: "admin", label: "Admin Invite" },
];

const RegisterPage = () => {
  const [tab, setTab] = useState("student");
  const [institutions, setInstitutions] = useState([]);
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    institutionCode: "",
    externalId: "",
    inviteSecret: "",
    contact: "",
    otp: "",
    relationship: "Guardian",
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/api/v1/institution/public")
      .then((res) => setInstitutions(res.data.institutions || []))
      .catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const requestParentOtp = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/register/parent/request-otp", {
        institutionCode: form.institutionCode,
        admissionNumber: form.externalId,
        contact: form.contact,
      });
      setOtpSent(true);
      toast.success(data.message);
      if (data.devOtp) toast.info(`Dev OTP: ${data.devOtp}`, { duration: 15000 });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let endpoint = "/api/v1/auth/register/student";
      const payload = {
        institutionCode: form.institutionCode,
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      };
      if (tab === "student") payload.studentId = form.externalId;
      if (tab === "faculty") {
        endpoint = "/api/v1/auth/register/faculty";
        payload.facultyId = form.externalId;
      }
      if (tab === "admin") {
        endpoint = "/api/v1/auth/register/admin";
        payload.adminId = form.externalId;
        payload.inviteSecret = form.inviteSecret;
      }
      if (tab === "parent") {
        endpoint = "/api/v1/auth/register/parent";
        payload.admissionNumber = form.externalId;
        payload.contact = form.contact;
        payload.otp = form.otp;
        payload.relationship = form.relationship;
      }
      const { data } = await api.post(endpoint, payload);
      setSession(data.user, null);
      toast.success(data.message);
      navigate(data.redirectTo || getDashboardPath(data.user.role));
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f9f8] p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#dceae8] bg-white p-7 shadow-lg">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <BrandLogo size="md" showTagline />
          <span className="erp-badge">Verified ID Onboarding</span>
        </div>

        <div className="mb-5 grid grid-cols-4 gap-1 rounded-xl bg-brand-50 p-1 ring-1 ring-inset ring-brand-100">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setTab(t.id); setOtpSent(false); }}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                tab === t.id ? "bg-brand-500 text-white shadow-sm" : "text-brand-800 hover:bg-brand-100/70"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              list="inst-codes"
              required
              placeholder="Institution Code (e.g. SUNRISE-SCH)"
              className="erp-input"
              value={form.institutionCode}
              onChange={set("institutionCode")}
            />
            <datalist id="inst-codes">
              {institutions.map((i) => (
                <option key={i._id} value={i.code}>{i.name} ({i.type})</option>
              ))}
            </datalist>
            <input
              required
              placeholder={tab === "parent" ? "Child Admission Number" : `${tab.toUpperCase()} ID`}
              className="erp-input"
              value={form.externalId}
              onChange={set("externalId")}
            />
          </div>
          {tab === "admin" && (
            <input required type="password" placeholder="Admin Invite Secret" className="erp-input" value={form.inviteSecret} onChange={set("inviteSecret")} />
          )}
          {tab === "parent" && (
            <div className="grid gap-2 sm:grid-cols-3">
              <input required placeholder="Registered Email or Mobile" className="erp-input sm:col-span-2" value={form.contact} onChange={set("contact")} />
              <button type="button" onClick={requestParentOtp} disabled={loading} className="erp-btn-secondary">
                {otpSent ? "Resend OTP" : "Send OTP"}
              </button>
              <input required placeholder="6-digit OTP" className="erp-input sm:col-span-2" value={form.otp} onChange={set("otp")} />
              <input placeholder="Relation (Mother/Father)" className="erp-input" value={form.relationship} onChange={set("relationship")} />
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Full Name" className="erp-input" value={form.name} onChange={set("name")} />
            <input required type="email" placeholder="Email Address" className="erp-input" value={form.email} onChange={set("email")} />
            <input required placeholder="Phone Number" className="erp-input" value={form.phone} onChange={set("phone")} />
            <input required type="password" minLength={8} placeholder="Password (min 8 chars)" className="erp-input" value={form.password} onChange={set("password")} />
          </div>
          <button type="submit" disabled={loading} className="erp-btn w-full">
            {loading ? "Verifying..." : "Verify & Create Account"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already verified? <Link to="/login" className="font-semibold text-brand-600 no-underline hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
