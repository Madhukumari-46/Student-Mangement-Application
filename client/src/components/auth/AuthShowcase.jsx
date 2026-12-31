import React from "react";
import { BellRing, BarChart3, QrCode, ShieldCheck } from "lucide-react";
import BrandLogo from "../layout/BrandLogo";

const FEATURES = [
  { icon: ShieldCheck, title: "Multi-Tenant Security", desc: "Isolated workspaces for Schools, Colleges & Universities." },
  { icon: BarChart3, title: "Attendance Intelligence", desc: "Live subject tracking with exact target-percentage planning." },
  { icon: BellRing, title: "Instant Lecture Alerts", desc: "Real-time schedules & native push notifications." },
  { icon: QrCode, title: "Digital Student IDs", desc: "Signed QR verification with zero personal data exposure." },
];

const AuthShowcase = () => (
  <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-900 p-10 text-white lg:flex">
    <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
    <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brand-300/20 blur-3xl" />

    <div className="relative">
      <BrandLogo size="lg" light showTagline />
    </div>

    <div className="relative my-10 space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
          One Unified Platform for Every Campus Role.
        </h2>
        <p className="mt-2 text-sm text-brand-100">
          Dedicated portals for Students, School Parents, Faculty, Staff, and Administrators.
        </p>
      </div>
      <div className="grid gap-3">
        {FEATURES.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
            <div className="rounded-lg bg-white/20 p-2 text-white">
              <Icon size={18} />
            </div>
            <div>
              <div className="text-sm font-semibold">{title}</div>
              <div className="text-xs text-brand-100/90">{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="relative text-xs text-brand-100/80">
      © {new Date().getFullYear()} InstiFlow • Role-Based Multi-Tenant Educational ERP
    </div>
  </div>
);

export default AuthShowcase;
