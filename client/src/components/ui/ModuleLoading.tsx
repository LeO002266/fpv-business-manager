import React from 'react';

export const ModuleLoading: React.FC<{ label: string }> = ({ label }) => (
  <div role="status" aria-busy="true" className="space-y-5">
    <span className="sr-only">Loading {label}…</span>
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow-xs">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" aria-hidden="true" />
      Loading {label} from your workspace…
    </div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ))}
    </div>
    <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" />
  </div>
);
