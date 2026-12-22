import React, { useState } from 'react';
import { X, Target, ListChecks } from 'lucide-react';
import { Project } from '../../types';

interface ObjectiveScopeModalProps {
  project: Project;
  onSave: (details: Partial<Project>) => void;
  onClose: () => void;
}

export const ObjectiveScopeModal: React.FC<ObjectiveScopeModalProps> = ({
  project,
  onSave,
  onClose
}) => {
  const [objective, setObjective] = useState(project.objective || '');
  const [scope, setScope] = useState(project.scope || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ objective, scope });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[70] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">Edit Objective & Scope</h2>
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
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-blue-400" />
              Strategic Objective
            </label>
            <textarea
              rows={3}
              placeholder="State the high-level business or infrastructure goal..."
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5 text-blue-400" />
              In-Scope Deliverables & Boundaries
            </label>
            <textarea
              rows={6}
              placeholder="Bullet points or itemized deliverables..."
              className="w-full rounded-lg px-3 py-2 text-sm font-sans bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none whitespace-pre-wrap"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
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
              Save Scope & Objective
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
