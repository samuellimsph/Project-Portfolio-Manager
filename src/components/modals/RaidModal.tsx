import React, { useState } from 'react';
import { X, ShieldAlert } from 'lucide-react';
import { RaidItem, RaidType, RaidStatus } from '../../types';

interface RaidModalProps {
  item: RaidItem | null;
  projectId: string;
  onSave: (item: RaidItem) => void;
  onClose: () => void;
}

export const RaidModal: React.FC<RaidModalProps> = ({
  item,
  projectId,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState<Partial<RaidItem>>(
    item || {
      type: 'Risk',
      description: '',
      treatmentAction: '',
      owner: '',
      status: 'Open',
      startDate: new Date().toISOString().split('T')[0],
      endDate: ''
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description?.trim()) return;

    const finalItem: RaidItem = {
      id: item?.id || `r${Date.now()}`,
      projectId,
      type: (formData.type as RaidType) || 'Risk',
      description: formData.description.trim(),
      treatmentAction: formData.treatmentAction?.trim() || '',
      owner: formData.owner?.trim() || '',
      status: (formData.status as RaidStatus) || 'Open',
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : '',
      endDate: formData.endDate ? new Date(formData.endDate).toISOString() : '',
      comments: item?.comments || []
    };

    onSave(finalItem);
  };

  const startVal = formData.startDate ? formData.startDate.split('T')[0] : '';
  const endVal = formData.endDate ? formData.endDate.split('T')[0] : '';

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[70] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              {item ? 'Edit RAID Log Item' : 'Add RAID Log Item'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Item Classification
              </label>
              <select
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as RaidType })}
              >
                <option value="Risk">Risk</option>
                <option value="Assumption">Assumption</option>
                <option value="Issue">Issue</option>
                <option value="Dependency">Dependency</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Status
              </label>
              <select
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as RaidStatus })}
              >
                <option value="Open">Open</option>
                <option value="Mitigated">Mitigated</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Start / Identified Date
              </label>
              <input
                type="date"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none [color-scheme:dark]"
                value={startVal}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Target Resolution Date
              </label>
              <input
                type="date"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none [color-scheme:dark]"
                value={endVal}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Owner / Assignee
            </label>
            <input
              type="text"
              placeholder="e.g., Samuel Lim / Jeffrey Toh"
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.owner || ''}
              onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Detailed description of the risk, assumption, issue, or dependency..."
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Treatment / Action
            </label>
            <textarea
              rows={3}
              placeholder="Proposed treatment, mitigation strategy, or resolution action..."
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.treatmentAction || ''}
              onChange={(e) => setFormData({ ...formData, treatmentAction: e.target.value })}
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
              Save Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
