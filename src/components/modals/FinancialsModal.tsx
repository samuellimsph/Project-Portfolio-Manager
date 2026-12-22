import React, { useState } from 'react';
import { X, DollarSign, Wallet } from 'lucide-react';
import { Project } from '../../types';

interface FinancialsModalProps {
  project: Project;
  onSave: (details: Partial<Project>) => void;
  onClose: () => void;
}

export const FinancialsModal: React.FC<FinancialsModalProps> = ({
  project,
  onSave,
  onClose
}) => {
  const [budget, setBudget] = useState(project.budget || '$0');
  const [actualSpend, setActualSpend] = useState(project.actualSpend || '$0');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ budget, actualSpend });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[70] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Wallet className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Edit Financials</h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Approved Budget (CAPEX / OPEX)
            </label>
            <input
              type="text"
              placeholder="e.g., $495K or $1,000,000"
              className="w-full rounded-lg px-3 py-2 text-sm font-mono bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Actual Spend to Date
            </label>
            <input
              type="text"
              placeholder="e.g., $369K or $650,000"
              className="w-full rounded-lg px-3 py-2 text-sm font-mono bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={actualSpend}
              onChange={(e) => setActualSpend(e.target.value)}
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm transition-colors"
            >
              Save Financials
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
