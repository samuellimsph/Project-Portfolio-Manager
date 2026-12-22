import React, { useState, useMemo } from 'react';
import { X, Calendar, Flag, Layers, CheckCircle2 } from 'lucide-react';
import { Activity, ActivityCategory, ProjectStatus } from '../../types';

interface ActivityModalProps {
  activity: Activity | null;
  projectId: string;
  activities?: Activity[];
  displayYear: number;
  displayStart: number;
  onSave: (activity: Activity) => void;
  onClose: () => void;
}

export const ActivityModal: React.FC<ActivityModalProps> = ({
  activity,
  projectId,
  activities = [],
  displayYear,
  displayStart,
  onSave,
  onClose
}) => {
  // Normalize existing level: 0 -> 1 (Epic), 1 = Epic, 2 = Story, 3 = Task
  const initialLevel = useMemo(() => {
    if (!activity) return 1;
    if (activity.level === 0) return 1;
    if (activity.level === 2) return 2;
    if (activity.level === 3) return 3;
    return 1; // default to 1 (Epic)
  }, [activity]);

  const [formData, setFormData] = useState<Partial<Activity>>(
    activity
      ? { ...activity, level: initialLevel }
      : {
          name: '',
          category: 'Execution',
          startYear: displayYear,
          startMonth: displayStart,
          duration: 1,
          status: 'Not Started',
          isMilestone: false,
          level: 1,
          parentActivityId: ''
        }
  );

  // Available Epics (level 1 or legacy level 0) in current project (excluding self)
  const availableEpics = useMemo(() => {
    return activities.filter((a) => {
      if (activity && a.id === activity.id) return false;
      const lvl = a.level === 0 ? 1 : (a.level || 1);
      return lvl === 1;
    });
  }, [activities, activity]);

  // Available Stories (level 2) in current project (excluding self)
  const availableStories = useMemo(() => {
    return activities.filter((a) => {
      if (activity && a.id === activity.id) return false;
      return a.level === 2;
    });
  }, [activities, activity]);

  const initStartDate = useMemo(() => {
    if (!activity) return `${displayYear}-01-01`;
    const y = activity.startYear || displayYear;
    const m = Math.floor(activity.startMonth);
    const d = Math.max(1, Math.round((activity.startMonth - m) * 30));
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }, [activity, displayYear]);

  const initEndDate = useMemo(() => {
    if (!activity) return `${displayYear}-01-31`;
    const y = activity.startYear || displayYear;
    const endFloat = activity.startMonth + activity.duration;
    const m = Math.floor(endFloat);
    const realY = y + Math.floor(m / 12);
    const realM = m % 12;
    const d = Math.max(1, Math.round((endFloat - m) * 30));
    return `${realY}-${String(realM + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }, [activity, displayYear]);

  const [startDateStr, setStartDateStr] = useState(initStartDate);
  const [endDateStr, setEndDateStr] = useState(initEndDate);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) return;

    const startD = new Date(startDateStr);
    const endD = new Date(endDateStr);
    const startYear = startD.getFullYear();
    const startMonth = startD.getMonth() + (startD.getDate() / 30);
    const endYearFloat = endD.getFullYear() - startYear;
    const endMonth = (endYearFloat * 12) + endD.getMonth() + (endD.getDate() / 30);
    let duration = endMonth - startMonth;
    if (duration <= 0) duration = 0.2;

    const selectedLevel = Number(formData.level) || 1;
    let parentId = formData.parentActivityId || '';

    // If level is Story (2), tag to Epic. If none selected yet or invalid, default to first epic if available.
    if (selectedLevel === 2) {
      const parentExists = availableEpics.some((e) => e.id === parentId);
      if (!parentExists) {
        parentId = availableEpics.length > 0 ? availableEpics[0].id : '';
      }
    } else if (selectedLevel === 3) {
      // If level is Task (3), tag to Story. If none selected yet or invalid, default to first story if available.
      const parentExists = availableStories.some((s) => s.id === parentId);
      if (!parentExists) {
        parentId = availableStories.length > 0 ? availableStories[0].id : '';
      }
    } else {
      parentId = '';
    }

    const finalActivity: Activity = {
      id: activity?.id || `a${Date.now()}`,
      projectId,
      name: formData.name.trim(),
      category: (formData.category as ActivityCategory) || 'Execution',
      status: (formData.status as ProjectStatus) || 'Not Started',
      level: selectedLevel,
      parentActivityId: parentId || undefined,
      isMilestone: !!formData.isMilestone,
      startYear,
      startMonth,
      duration,
      comments: activity?.comments || []
    };

    onSave(finalActivity);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[70] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-white">
              {activity ? 'Edit Gantt Activity' : 'Add New Gantt Activity'}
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
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Activity Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Firewall Installation and VDOM creation"
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as ActivityCategory })}
              >
                <option value="Initiation">Initiation</option>
                <option value="Planning">Planning</option>
                <option value="Execution">Execution</option>
                <option value="Monitoring/Testing">Monitoring/Testing</option>
                <option value="Closing">Closing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>WBS Indent Level</span>
              </label>
              <select
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
                value={formData.level || 1}
                onChange={(e) => {
                  const newLvl = Number(e.target.value);
                  let defaultParent = '';
                  if (newLvl === 2 && availableEpics.length > 0) {
                    defaultParent = availableEpics[0].id;
                  } else if (newLvl === 3 && availableStories.length > 0) {
                    defaultParent = availableStories[0].id;
                  }
                  setFormData({
                    ...formData,
                    level: newLvl,
                    parentActivityId: defaultParent
                  });
                }}
              >
                <option value={1}>Level 1 (EPIC)</option>
                <option value={2}>Level 2 (STORY)</option>
                <option value={3}>Level 3 (TASK)</option>
              </select>
            </div>
          </div>

          {/* Jira Hierarchy Parent Tagging Dropdown */}
          {Number(formData.level) === 2 && (
            <div className="bg-blue-950/30 border border-blue-900/50 p-3 rounded-lg space-y-1.5 animate-in fade-in duration-150">
              <label className="block text-xs font-semibold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span>Tagged to Epic (Required for Story) *</span>
              </label>
              {availableEpics.length === 0 ? (
                <p className="text-xs text-amber-300/90 italic">
                  No Level 1 (EPIC) exists yet. Please create an EPIC first or this story will act as a standalone story.
                </p>
              ) : (
                <select
                  required
                  className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-blue-800/80 focus:border-blue-400 focus:outline-none"
                  value={formData.parentActivityId || (availableEpics[0]?.id ?? '')}
                  onChange={(e) => setFormData({ ...formData, parentActivityId: e.target.value })}
                >
                  <option value="" disabled>-- Select Parent Epic --</option>
                  {availableEpics.map((epic) => (
                    <option key={epic.id} value={epic.id}>
                      [EPIC] {epic.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {Number(formData.level) === 3 && (
            <div className="bg-purple-950/30 border border-purple-900/50 p-3 rounded-lg space-y-1.5 animate-in fade-in duration-150">
              <label className="block text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Tagged to Story (Required for Task) *</span>
              </label>
              {availableStories.length === 0 ? (
                <p className="text-xs text-amber-300/90 italic">
                  No Level 2 (STORY) exists yet. Please create a STORY first or this task will act as a standalone task.
                </p>
              ) : (
                <select
                  required
                  className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-purple-800/80 focus:border-purple-400 focus:outline-none"
                  value={formData.parentActivityId || (availableStories[0]?.id ?? '')}
                  onChange={(e) => setFormData({ ...formData, parentActivityId: e.target.value })}
                >
                  <option value="" disabled>-- Select Parent Story --</option>
                  {availableStories.map((story) => (
                    <option key={story.id} value={story.id}>
                      [STORY] {story.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none [color-scheme:dark]"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none [color-scheme:dark]"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              className="w-full rounded-lg px-3 py-2 text-sm bg-slate-800 text-slate-100 border border-slate-700 focus:border-blue-500 focus:outline-none"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
            >
              <option value="Not Started">Not Started</option>
              <option value="On Track">On Track</option>
              <option value="At Risk">At Risk</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex items-center space-x-3 pt-2 bg-slate-800/40 p-3 rounded-lg border border-slate-800">
            <input
              type="checkbox"
              id="milestone-check"
              className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
              checked={!!formData.isMilestone}
              onChange={(e) => setFormData({ ...formData, isMilestone: e.target.checked })}
            />
            <label htmlFor="milestone-check" className="text-xs text-slate-200 cursor-pointer flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-amber-400" />
              <span>Promote as Executive Milestone (Display on Executive Dashboard Overview)</span>
            </label>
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
              Save Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
