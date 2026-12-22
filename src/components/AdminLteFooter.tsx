import React from 'react';

export const AdminLteFooter: React.FC = () => {
  return (
    <footer className="w-full bg-slate-900 border-t border-slate-800 px-6 py-3 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 print-hide">
      <div className="flex items-center space-x-1.5">
        <strong className="text-slate-300 font-semibold">
          Copyright &copy; 2026 SPH Media PMO.
        </strong>
        <span className="hidden sm:inline text-slate-500">All rights reserved.</span>
      </div>

      <div className="flex items-center space-x-3 text-[11px] text-slate-500">
        <span className="hidden md:inline">
          SPH Executive Portfolio System
        </span>
        <span className="text-slate-700">|</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span className="text-slate-300 font-mono font-semibold">Version 4.0.0-AdminLTE</span>
        </div>
      </div>
    </footer>
  );
};
