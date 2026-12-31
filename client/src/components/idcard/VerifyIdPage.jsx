import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, XCircle } from "lucide-react";
import { api } from "../../lib/http";
import BrandLogo from "../layout/BrandLogo";

const VerifyIdPage = () => {
  const { token } = useParams();
  const { data, isLoading, error } = useQuery({
    queryKey: ["verify-id", token],
    queryFn: () => api.get(`/api/v1/id-card/verify/${token}`).then((r) => r.data),
    retry: false,
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f9f8] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#dceae8] bg-white p-7 text-center shadow-lg">
        <div className="mb-5 flex justify-center">
          <BrandLogo size="md" showTagline />
        </div>
        {isLoading && <p className="text-sm text-slate-500">Verifying student ID...</p>}
        {(error || (data && !data.valid)) && (
          <div className="space-y-2">
            <XCircle size={42} className="mx-auto text-rose-500" />
            <h1 className="text-xl font-bold text-slate-900">Invalid or Inactive ID</h1>
            <p className="text-sm text-slate-500">
              {error?.response?.data?.message || `Card status: ${data?.verification?.status}`}
            </p>
          </div>
        )}
        {data?.valid && (
          <div className="space-y-3">
            <CheckCircle2 size={46} className="mx-auto text-brand-500" />
            <h1 className="text-xl font-extrabold text-brand-900">Verified Student ID</h1>
            <div className="space-y-1.5 rounded-2xl bg-brand-50/70 p-4 text-left text-sm ring-1 ring-brand-100">
              <div><span className="font-medium text-slate-500">Institution:</span> <strong>{data.verification.institutionName}</strong></div>
              <div><span className="font-medium text-slate-500">Name:</span> <strong>{data.verification.studentName}</strong></div>
              <div><span className="font-medium text-slate-500">Card #:</span> {data.verification.cardNumber}</div>
              <div><span className="font-medium text-slate-500">Level:</span> {data.verification.level || "N/A"}</div>
              <div><span className="font-medium text-slate-500">Academic Year:</span> {data.verification.academicYear}</div>
              <div><span className="font-medium text-slate-500">Status:</span> <span className="font-bold uppercase text-brand-600">{data.verification.status}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyIdPage;
