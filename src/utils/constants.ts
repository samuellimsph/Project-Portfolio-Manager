import { ProjectStatus, TaskStatus, RaidType } from '../types';

export const ALL_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export const DEPARTMENTS = [
  'ALL',
  'Infra & Ops',
  'Corp Systems',
  'Cyber Security',
  'Digital Workspace'
];

export const STATUS_COLORS: Record<ProjectStatus, string> = {
  'Not Started': 'bg-slate-600 text-slate-100',
  'On Track': 'bg-emerald-600 text-white',
  'At Risk': 'bg-amber-600 text-white',
  'Overdue': 'bg-rose-600 text-white',
  'Completed': 'bg-blue-600 text-white'
};

export const STATUS_BADGE_STYLES: Record<ProjectStatus, string> = {
  'Not Started': 'bg-slate-700/80 text-slate-300 border-slate-600',
  'On Track': 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60',
  'At Risk': 'bg-amber-950/60 text-amber-300 border-amber-700/60',
  'Overdue': 'bg-rose-950/60 text-rose-300 border-rose-700/60',
  'Completed': 'bg-blue-950/60 text-blue-300 border-blue-700/60'
};

export const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
  'Pending': 'text-slate-400 bg-slate-800 border-slate-700',
  'In Progress': 'text-blue-400 bg-blue-950/60 border-blue-800/60',
  'Blocked': 'text-rose-400 bg-rose-950/60 border-rose-800/60',
  'Completed': 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60'
};

export const RAID_STYLES: Record<RaidType, { bg: string; text: string; dot: string; border: string }> = {
  'Risk': {
    bg: 'bg-amber-950/60',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
    border: 'border-amber-800/60'
  },
  'Assumption': {
    bg: 'bg-blue-950/60',
    text: 'text-blue-300',
    dot: 'bg-blue-400',
    border: 'border-blue-800/60'
  },
  'Issue': {
    bg: 'bg-rose-950/60',
    text: 'text-rose-300',
    dot: 'bg-rose-400',
    border: 'border-rose-800/60'
  },
  'Dependency': {
    bg: 'bg-purple-950/60',
    text: 'text-purple-300',
    dot: 'bg-purple-400',
    border: 'border-purple-800/60'
  }
};

export const formatDateStr = (dateStr?: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
};

export const formatShortDate = (dateStr?: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
};

// Date math helpers for Action Items Week / Month filtering
export const getStartOfWeek = (d: Date): number => {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff)).setHours(0, 0, 0, 0);
};

export const getEndOfWeek = (d: Date): number => {
  const start = new Date(getStartOfWeek(d));
  return new Date(start.setDate(start.getDate() + 6)).setHours(23, 59, 59, 999);
};

export const getStartOfMonth = (d: Date): number => {
  const date = new Date(d);
  return new Date(date.getFullYear(), date.getMonth(), 1).setHours(0, 0, 0, 0);
};

export const getEndOfMonth = (d: Date): number => {
  const date = new Date(d);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).setHours(23, 59, 59, 999);
};
