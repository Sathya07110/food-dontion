import React from 'react';

export default function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-[#238636] flex items-center justify-center shadow-sm shrink-0">
        <svg viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none">
          <path
            d="M16 4C9.373 4 4 9.373 4 16s5.373 12 12 12 12-5.373 12-12"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M24 5c-4.5 0-8.5 3.5-8.5 8.5 5 0 8.5-3.5 8.5-8.5Z"
            fill="currentColor"
          />
          <path
            d="M11.5 16.5c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5c0 3-4.5 6.5-4.5 6.5s-4.5-3.5-4.5-6.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="text-lg font-extrabold tracking-tight text-[#162B1D]">
            Food<span className="text-[#238636]">Loop</span>
          </span>
          <p className="text-[10px] font-medium text-[#4B6353] -mt-0.5">
            Zero Waste · Full Hearts
          </p>
        </div>
      )}
    </div>
  );
}
