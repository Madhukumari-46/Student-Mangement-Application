import React from "react";

const BrandLogo = ({ size = "md", showTagline = false, light = false }) => {
  const imgSize = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const textSize = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${imgSize} flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-brand-200`}
      >
        <img
          src="/instiflow-logo.jpg"
          alt="InstiFlow Logo"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="min-w-0 leading-tight">
        <div
          className={`${textSize} font-extrabold tracking-tight ${
            light ? "text-white" : "text-brand-900"
          }`}
        >
          Insti<span className={light ? "text-brand-200" : "text-brand-500"}>Flow</span>
        </div>
        {showTagline && (
          <div
            className={`text-[11px] font-medium ${
              light ? "text-brand-100/90" : "text-slate-500"
            }`}
          >
            Smart Educational ERP
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
