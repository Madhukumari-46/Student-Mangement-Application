import React from "react";
import { useQuery } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { Printer, ShieldCheck } from "lucide-react";
import { api } from "../../lib/http";
import BrandLogo from "../layout/BrandLogo";

const DigitalIdCardPage = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["my-id-card"],
    queryFn: () => api.get("/api/v1/id-card/me").then((r) => r.data),
  });

  if (isLoading) return <div className="text-slate-500">Generating ID card...</div>;
  if (error) {
    return (
      <div className="erp-card border-amber-200 bg-amber-50 text-amber-800">
        {error.response?.data?.message || "Digital ID card unavailable."}
      </div>
    );
  }

  const { card, institution, student } = data;
  const verifyUrl = `${window.location.origin}/verify-id/${card.verificationToken}`;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-brand-900">Digital Student ID Card</h1>
        <button onClick={() => window.print()} className="erp-btn-secondary">
          <Printer size={16} /> Print / Save PDF
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-brand-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 px-6 py-4 text-white">
          <BrandLogo size="sm" light />
          <span className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
            <ShieldCheck size={14} /> {card.status.toUpperCase()}
          </span>
        </div>

        <div className="p-6">
          <div className="mb-4 text-center">
            <div className="text-lg font-extrabold text-brand-900">{institution?.name}</div>
            <div className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              {institution?.type} • Session {card.academicYear}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={student?.avatar?.url || "/instiflow-logo.jpg"}
                alt={student?.name}
                className="h-20 w-20 rounded-2xl border-2 border-brand-200 object-cover"
              />
              <div className="space-y-0.5 text-sm">
                <div className="text-lg font-bold text-slate-900">{student?.name}</div>
                <div className="font-semibold text-brand-700">ID: {card.cardNumber}</div>
                <div className="text-slate-600">
                  {student?.classLevel || student?.department || "Student"}
                  {student?.section ? ` • Sec ${student.section}` : ""}
                  {student?.semester ? ` • ${student.semester}` : ""}
                </div>
                <div className="text-xs text-slate-400">
                  Valid until: {new Date(card.validUntil).toLocaleDateString()}
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-2">
              <QRCodeSVG value={verifyUrl} size={96} fgColor="#0f6966" />
            </div>
          </div>
          <p className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-400">
            QR encodes only a signed verification token — no personal data is stored inside the QR code.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DigitalIdCardPage;
