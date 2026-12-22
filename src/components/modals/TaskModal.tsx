import React, { useState } from 'react';
import { X, CheckSquare } from 'lucide-react';
import { Task, TaskStatus } from '../../types';

interface TaskModalProps {
  task: Task | null;
  projectId: string;
  onSave: (task: Task) => void;
  onClose: () => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  projectId,
  onSave,
  onClose
}) => {
  const [formData, setFormData] = useState<Partial<Task>>(
    task || {
      date: new Date().toISOString(),
      name: '',
      details: '',
      status: 'Pending'
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    const finalTask: Task = {
      id: task?.id || `t${Date.now()}`,
      projectId,
      name: formData.name.trim(),
      details: formData.details?.trim() || '',
      date: formData.date || new Date().toISOString(),
      status: (formData.status as TaskStatus) || 'Pending'
    };

    onSave(finalTask);
  };

  const currentDateValue = formData.date ? formData.date.split('T')[0] : new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[70] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">
              {task ? 'Edit Action Item' : 'Add Action Item'}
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
                Target Date
              </label>
              <input
                type="date"
                required
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none [color-scheme:dark]"
                value={currentDateValue}
                onChange={(e) => setFormData({ ...formData, date: new Date(e.target.value).toISOString() })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Status
              </label>
              <select
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as TaskStatus })}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Blocked">Blocked</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Action Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Submit PO to Procurement"
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Details & Context
            </label>
            <textarea
              rows={3}
              placeholder="Detailed description or blockers..."
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.details || ''}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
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
              Save Action
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
