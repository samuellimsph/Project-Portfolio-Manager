import React, { useState } from 'react';
import { X, Users, Building2 } from 'lucide-react';
import { Project } from '../../types';

interface ProjectDetailsModalProps {
  project: Project;
  onSave: (details: Partial<Project>) => void;
  onClose: () => void;
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState({
    sponsor: project.sponsor || '',
    manager: project.manager || '',
    techLead: project.techLead || '',
    teamMembers: project.teamMembers || '',
    department: project.department || 'Infra & Ops'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[70] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">Edit Team & Governance</h2>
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
                Executive Sponsor
              </label>
              <input
                type="text"
                placeholder="e.g., Jeffrey Toh"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.sponsor}
                onChange={(e) => setFormData({ ...formData, sponsor: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Project Manager
              </label>
              <input
                type="text"
                placeholder="e.g., Samuel Lim"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.manager}
                onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Technical Lead
              </label>
              <input
                type="text"
                placeholder="e.g., Wong Yoke How / Chong Ai Chung"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.techLead}
                onChange={(e) => setFormData({ ...formData, techLead: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                <option value="Infra & Ops">Infra & Ops</option>
                <option value="Corp Systems">Corp Systems</option>
                <option value="Cyber Security">Cyber Security</option>
                <option value="Digital Workspace">Digital Workspace</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Team Members & Contributors
            </label>
            <textarea
              rows={3}
              placeholder="Comma-separated or listed team members..."
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.teamMembers}
              onChange={(e) => setFormData({ ...formData, teamMembers: e.target.value })}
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
              Save Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
