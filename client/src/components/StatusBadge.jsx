import React from 'react';

const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-[#E7F5EA] text-[#1A6829] border-[#BEE5C5]',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Completed: 'bg-sky-50 text-sky-700 border-sky-200',
  Expired: 'bg-gray-100 text-gray-600 border-gray-300',
  Allocated: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Picked Up': 'bg-amber-50 text-amber-700 border-amber-200',
  'In Transit': 'bg-sky-50 text-sky-700 border-sky-200',
  Delivered: 'bg-[#E7F5EA] text-[#1A6829] border-[#BEE5C5]',
  Available: 'bg-[#E7F5EA] text-[#1A6829] border-[#BEE5C5]',
  'On Duty': 'bg-amber-50 text-amber-700 border-amber-200',
  Offline: 'bg-gray-100 text-gray-600 border-gray-300',
};

export default function StatusBadge({ status, isExpired = false }) {
  const display = isExpired && status !== 'Completed' && status !== 'Rejected' ? 'Expired' : status;
  const cls = STATUS_STYLES[display] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {display}
    </span>
  );
}
