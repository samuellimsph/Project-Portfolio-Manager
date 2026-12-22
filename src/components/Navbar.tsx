import React, { useState } from 'react';
import {
  FileDown,
  ClipboardList,
  Code2,
  Database,
  Bell,
  User,
  ShieldAlert,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { isGoogleAppsScript } from '../services/apiService';
import { Project } from '../types';

interface NavbarProps {
  departments: string[];
  selectedDepartment: string;
  onSelectDepartment: (dept: string) => void;
  isProjectDetail: boolean;
  activeProjectName?: string;
  currentUser: string;
  onExportPDF: () => void;
  onOpenLogs: () => void;
  onOpenAppsScript: () => void;
  projects?: Project[];
  onSelectProject?: (id: string | null) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  departments,
  selectedDepartment,
  onSelectDepartment,
  isProjectDetail,
  activeProjectName,
  currentUser,
  onExportPDF,
  onOpenLogs,
  onOpenAppsScript,
  projects = [],
  onSelectProject
}) => {
  const isGAS = isGoogleAppsScript();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Aggregate pending items
  const openRisks = projects.flatMap((p) =>
    (p.raidItems || [])
      .filter((r) => r.status === 'Open')
      .map((r) => ({ ...r, projectName: p.name, projectId: p.id }))
  );

  const pendingTasks = projects.flatMap((p) =>
    (p.tasks || [])
      .filter((t) => t.status === 'Pending' || t.status === 'In Progress')
      .map((t) => ({ ...t, projectName: p.name, projectId: p.id }))
  );

  const totalAlerts = openRisks.length + pendingTasks.length;

  return (
    <header className="w-full bg-slate-900 border-b border-slate-800 px-4 lg:px-8 h-16 flex items-center justify-between sticky top-0 z-40 shadow-xs print-hide">
      {/* Left: Brand Identity & Breadcrumb */}
      <div className="flex items-center space-x-4">
        <div
          className="flex items-center space-x-2.5 cursor-pointer select-none group"
          onClick={() => onSelectProject && onSelectProject(null)}
          title="Return to Portfolio Dashboard"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            S
          </div>
          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight text-white leading-tight">
              SPH <span className="text-blue-400 font-semibold">Media</span>
            </span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider -mt-0.5">
              Portfolio PMO
            </span>
          </div>
        </div>

        <div className="hidden md:block h-6 w-px bg-slate-800"></div>

        {/* Quick Breadcrumbs */}
        <nav className="hidden sm:flex items-center space-x-2 text-xs">
          <button
            onClick={() => onSelectProject && onSelectProject(null)}
            className="text-slate-400 hover:text-white font-medium transition-colors"
          >
            Portfolio
          </button>
          <span className="text-slate-600">/</span>
          <span className="text-blue-400 font-semibold truncate max-w-[260px]">
            {isProjectDetail
              ? activeProjectName || 'Project Details'
              : selectedDepartment === 'ALL'
              ? 'All Initiatives'
              : selectedDepartment}
          </span>
        </nav>
      </div>

      {/* Center: Department Switcher in Navbar for direct access */}
      {!isProjectDetail && (
        <div className="hidden lg:flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
          {departments.map((dept) => {
            const active = selectedDepartment === dept;
            return (
              <button
                key={dept}
                onClick={() => onSelectDepartment(dept)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>
      )}

      {/* Right: Actions, Notifications & User Dropdown */}
      <div className="flex items-center space-x-2.5">
        {/* Backend Status Badge */}
        <div
          onClick={onOpenAppsScript}
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] text-slate-300 cursor-pointer hover:border-slate-600 transition-colors"
          title="Google Sheets & Apps Script connection status"
        >
          <Database className={`w-3.5 h-3.5 ${isGAS ? 'text-emerald-400' : 'text-blue-400'}`} />
          <span className="font-medium">
            {isGAS ? 'Sheets Live' : 'AppsScript / Local'}
          </span>
        </div>

        {/* Export PDF Button */}
        <button
          onClick={onExportPDF}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-300 bg-rose-950/40 border border-rose-800/60 hover:bg-rose-900/50 hover:text-rose-100 transition-colors shadow-xs"
          title="Export Executive PDF Report"
        >
          <FileDown className="w-3.5 h-3.5 text-rose-400" />
          <span className="hidden sm:inline">Export PDF</span>
        </button>

        {/* Audit Logs Button */}
        <button
          onClick={onOpenLogs}
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
          title="Audit Trail & Action Logs"
        >
          <ClipboardList className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden xl:inline">Audit Logs</span>
        </button>

        {/* Notifications Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 relative transition-colors"
            title="Portfolio Notifications & Alerts"
          >
            <Bell className="w-4 h-4" />
            {totalAlerts > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center">
                {Math.min(totalAlerts, 9)}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel (AdminLTE style) */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Portfolio Alerts ({totalAlerts})
                </span>
                <span className="text-[10px] text-slate-400">
                  {openRisks.length} Risks • {pendingTasks.length} Tasks
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800 text-xs">
                {openRisks.slice(0, 4).map((r) => (
                  <div
                    key={r.id}
                    className="p-3 hover:bg-slate-800/60 cursor-pointer transition-colors"
                    onClick={() => {
                      if (onSelectProject) onSelectProject(r.projectId);
                      setShowNotifications(false);
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-rose-400 font-semibold text-[11px]">
                      <ShieldAlert className="w-3 h-3" />
                      <span>{r.projectName}</span>
                    </div>
                    <div className="text-slate-200 mt-1 line-clamp-2">{r.description}</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Owner: {r.owner} • Status: {r.status}
                    </div>
                  </div>
                ))}

                {pendingTasks.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="p-3 hover:bg-slate-800/60 cursor-pointer transition-colors"
                    onClick={() => {
                      if (onSelectProject) onSelectProject(t.projectId);
                      setShowNotifications(false);
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-blue-400 font-semibold text-[11px]">
                      <Calendar className="w-3 h-3" />
                      <span>{t.projectName}</span>
                    </div>
                    <div className="text-slate-200 mt-1 line-clamp-1">{t.name}</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      Due: {t.date ? new Date(t.date).toLocaleDateString() : 'Pending'}
                    </div>
                  </div>
                ))}

                {totalAlerts === 0 && (
                  <div className="p-4 text-center text-slate-500 text-xs">
                    No active risks or overdue action items!
                  </div>
                )}
              </div>

              <div className="p-2 border-t border-slate-800 text-center">
                <button
                  onClick={() => {
                    onExportPDF();
                    setShowNotifications(false);
                  }}
                  className="text-xs text-blue-400 hover:underline font-semibold"
                >
                  Generate Full Portfolio Status Report &rarr;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 border border-blue-500 flex items-center justify-center text-white font-bold text-xs shadow-xs">
              {currentUser.charAt(0).toUpperCase() || 'S'}
            </div>
            <div className="hidden lg:flex flex-col text-xs leading-tight">
              <span className="font-bold text-slate-200">
                {currentUser.split('@')[0] || 'Samuel Lim'}
              </span>
              <span className="text-[10px] text-slate-400">PMO Lead</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:inline" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
              <div className="border-b border-slate-800 pb-2 mb-2">
                <div className="font-bold text-white text-sm">
                  {currentUser.split('@')[0] || 'Samuel Lim'}
                </div>
                <div className="text-[11px] text-slate-400 truncate">{currentUser}</div>
                <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 text-[10px] font-semibold">
                  SPH Media Technology PMO
                </div>
              </div>

              <div className="space-y-1">
                <button
                  onClick={() => {
                    onOpenAppsScript();
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-left transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Google Apps Script Setup</span>
                </button>
                <button
                  onClick={() => {
                    onOpenLogs();
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-left transition-colors"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-slate-400" />
                  <span>View Activity Audit Logs</span>
                </button>
                <button
                  onClick={() => {
                    onExportPDF();
                    setShowUserMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white text-left transition-colors"
                >
                  <FileDown className="w-3.5 h-3.5 text-rose-400" />
                  <span>Download Executive PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
