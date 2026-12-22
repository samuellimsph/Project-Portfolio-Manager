import React, { useState } from 'react';
import {
  Star,
  Trash2,
  Plus,
  ChevronDown,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  DollarSign,
  ShieldAlert,
  CheckCircle2,
  Table as TableIcon,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  FileDown,
  ExternalLink,
  Users
} from 'lucide-react';
import { Project, ProjectStatus } from '../types';
import { ALL_MONTHS, STATUS_COLORS, RAID_STYLES } from '../utils/constants';
import { ProjectStatusDropdown } from './ProjectStatusDropdown';
import { calculatePortfolioMetrics } from '../utils/executiveReportHelper';

interface DashboardViewProps {
  projects: Project[];
  departmentFilter: string;
  displayStart: number;
  displayEnd: number;
  displayYear: number;
  onChangeDisplayStart: (m: number) => void;
  onChangeDisplayEnd: (m: number) => void;
  onChangeDisplayYear: (y: number) => void;
  onSelectProject: (projectId: string) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  onDeleteProject: (projectId: string, name: string) => void;
  onAddProject: () => void;
  onOpenFinancialsModal?: () => void;
  onOpenReportModal?: () => void;
  activeViewTab?: 'gantt' | 'table' | 'raid';
  onSelectViewTab?: (tab: 'gantt' | 'table' | 'raid') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  departmentFilter,
  displayStart,
  displayEnd,
  displayYear,
  onChangeDisplayStart,
  onChangeDisplayEnd,
  onChangeDisplayYear,
  onSelectProject,
  onUpdateProjectStatus,
  onDeleteProject,
  onAddProject,
  onOpenFinancialsModal,
  onOpenReportModal,
  activeViewTab = 'gantt',
  onSelectViewTab
}) => {
  const [hoveredActivity, setHoveredActivity] = useState<string | null>(null);
  const [internalViewTab, setInternalViewTab] = useState<'gantt' | 'table' | 'raid'>(activeViewTab);

  const viewTab = onSelectViewTab ? activeViewTab : internalViewTab;
  const setViewTab = onSelectViewTab ? onSelectViewTab : setInternalViewTab;

  // Filter and sort: Key Projects first
  const filteredProjects = projects.filter(
    (p) => departmentFilter === 'ALL' || p.department === departmentFilter
  );

  const displayedProjects = [...filteredProjects].sort((a, b) => {
    if (a.projectType === 'Key Project' && b.projectType !== 'Key Project') return -1;
    if (a.projectType !== 'Key Project' && b.projectType === 'Key Project') return 1;
    return 0;
  });

  // Calculate live portfolio metrics for AdminLTE v4 Small Boxes
  const metrics = calculatePortfolioMetrics(filteredProjects);

  // Calculate position of Today's vertical marker line
  const getRedLinePosition = (): number => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentDay = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), currentMonth + 1, 0).getDate();
    const visibleMonths = displayEnd - displayStart + 1;

    if (
      now.getFullYear() !== displayYear ||
      currentMonth < displayStart ||
      currentMonth > displayEnd
    ) {
      return -1;
    }

    const monthOffset = currentMonth - displayStart;
    const exactMonthFloat = monthOffset + currentDay / daysInMonth;
    return (exactMonthFloat / visibleMonths) * 100;
  };

  const redLinePercent = getRedLinePosition();
  const visibleMonthsList = ALL_MONTHS.slice(displayStart, displayEnd + 1);

  const getBarStyles = (startMonth: number, duration: number, startYear: number) => {
    const absoluteActivityStart = startYear * 12 + startMonth;
    const absoluteActivityEnd = absoluteActivityStart + duration;
    const absoluteDisplayStart = displayYear * 12 + displayStart;
    const absoluteDisplayEnd = displayYear * 12 + displayEnd;
    const visibleMonths = displayEnd - displayStart + 1;

    if (
      absoluteActivityEnd <= absoluteDisplayStart ||
      absoluteActivityStart >= absoluteDisplayEnd + 1
    ) {
      return { display: 'none' };
    }

    const visibleStart = Math.max(absoluteActivityStart, absoluteDisplayStart);
    const visibleEnd = Math.min(absoluteActivityEnd, absoluteDisplayEnd + 1);

    const leftPercent = ((visibleStart - absoluteDisplayStart) / visibleMonths) * 100;
    const widthPercent = ((visibleEnd - visibleStart) / visibleMonths) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${Math.max(widthPercent, 1.2)}%`
    };
  };

  return (
    <div className="w-full space-y-6">
      {/* ============================================================== */}
      {/* ADMINLTE v4: "SMALL BOXES" KPI ROW                             */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print-hide">
        {/* Small Box 1: Capital Budget (Primary / Blue) */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white shadow-lg border border-blue-500/30 flex flex-col justify-between group">
          <div className="p-4 relative z-10">
            <div className="text-2xl font-black font-mono tracking-tight tabular-nums drop-shadow-xs">
              {metrics.totalSpendFormatted}
              <span className="text-xs font-normal text-blue-200 ml-1.5 font-sans">
                / {metrics.totalBudgetFormatted}
              </span>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-100 mt-1">
              Capital Budget Allocation
            </div>

            {/* Utilization progress bar */}
            <div className="mt-2.5">
              <div className="w-full bg-blue-950/60 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-white h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(parseFloat(metrics.spendUtilization), 100)}%`
                  }}
                ></div>
              </div>
              <div className="text-[10px] text-blue-200 mt-1 font-semibold">
                {metrics.spendUtilization}% Capital Utilized
              </div>
            </div>
          </div>

          {/* Watermark Icon */}
          <DollarSign className="absolute -right-3 -bottom-3 w-24 h-24 text-white/10 group-hover:scale-110 group-hover:text-white/15 transition-all duration-300 pointer-events-none" />

          {/* Small Box Footer */}
          <button
            onClick={() => onOpenFinancialsModal && onOpenFinancialsModal()}
            className="w-full bg-blue-950/40 hover:bg-blue-950/60 text-blue-100 hover:text-white py-1.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-t border-blue-500/20 transition-colors z-10"
          >
            <span>Review Financials &amp; Spend</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Small Box 2: Portfolio Health (Success / Green) */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-emerald-800 text-white shadow-lg border border-emerald-500/30 flex flex-col justify-between group">
          <div className="p-4 relative z-10">
            <div className="text-2xl font-black font-mono tracking-tight tabular-nums drop-shadow-xs">
              {displayedProjects.length}
              <span className="text-xs font-normal text-emerald-200 ml-1.5 font-sans">
                {displayedProjects.length === 1 ? 'Project' : 'Initiatives'}
              </span>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100 mt-1">
              Active Portfolio Health
            </div>

            <div className="mt-2.5 flex items-center gap-2 text-[10px] font-bold flex-wrap">
              <span className="bg-emerald-950/60 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/30">
                {metrics.statusCounts['On Track']} On Track
              </span>
              <span className="bg-emerald-950/60 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/30">
                {metrics.statusCounts['In Progress']} In Progress
              </span>
              {metrics.statusCounts['At Risk'] > 0 && (
                <span className="bg-amber-500/40 text-amber-200 px-2 py-0.5 rounded-full border border-amber-400/40">
                  {metrics.statusCounts['At Risk']} At Risk
                </span>
              )}
            </div>
          </div>

          {/* Watermark Icon */}
          <Layers className="absolute -right-3 -bottom-3 w-24 h-24 text-white/10 group-hover:scale-110 group-hover:text-white/15 transition-all duration-300 pointer-events-none" />

          {/* Small Box Footer */}
          <button
            onClick={() => setViewTab('table')}
            className="w-full bg-emerald-950/40 hover:bg-emerald-950/60 text-emerald-100 hover:text-white py-1.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-t border-emerald-500/20 transition-colors z-10"
          >
            <span>View All Initiatives</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Small Box 3: Milestone Delivery (Warning / Amber) */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-600 via-amber-500 to-amber-700 text-white shadow-lg border border-amber-400/30 flex flex-col justify-between group">
          <div className="p-4 relative z-10">
            <div className="text-2xl font-black font-mono tracking-tight tabular-nums drop-shadow-xs">
              {metrics.activityCompletionRate}%
              <span className="text-xs font-normal text-amber-100 ml-1.5 font-sans">
                Completion Rate
              </span>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-100 mt-1">
              Key Deliverables &amp; Milestones
            </div>

            {/* Delivery Progress Bar */}
            <div className="mt-2.5">
              <div className="w-full bg-amber-950/60 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-white h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(parseFloat(metrics.activityCompletionRate), 100)}%`
                  }}
                ></div>
              </div>
              <div className="text-[10px] text-amber-100 mt-1 font-semibold">
                {metrics.completedActivities} of {metrics.totalActivities} Deliverables Finished
              </div>
            </div>
          </div>

          {/* Watermark Icon */}
          <CheckCircle2 className="absolute -right-3 -bottom-3 w-24 h-24 text-white/10 group-hover:scale-110 group-hover:text-white/15 transition-all duration-300 pointer-events-none" />

          {/* Small Box Footer */}
          <button
            onClick={() => setViewTab('gantt')}
            className="w-full bg-amber-950/40 hover:bg-amber-950/60 text-amber-100 hover:text-white py-1.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-t border-amber-400/20 transition-colors z-10"
          >
            <span>Timeline Gantt Roadmap</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Small Box 4: RAID Governance (Danger / Red) */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-rose-700 via-rose-600 to-rose-800 text-white shadow-lg border border-rose-500/30 flex flex-col justify-between group">
          <div className="p-4 relative z-10">
            <div className="text-2xl font-black font-mono tracking-tight tabular-nums drop-shadow-xs">
              {metrics.openRaidItems}
              <span className="text-xs font-normal text-rose-200 ml-1.5 font-sans">
                Active Items
              </span>
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-100 mt-1">
              RAID Governance Exposure
            </div>

            <div className="mt-2.5 flex items-center gap-2 text-[10px] font-bold">
              <span className="bg-rose-950/60 text-rose-200 px-2 py-0.5 rounded-full border border-rose-400/30">
                {metrics.highRisksCount} Managed Risks
              </span>
              <span className="text-rose-200">0 Critical Escalations</span>
            </div>
          </div>

          {/* Watermark Icon */}
          <ShieldAlert className="absolute -right-3 -bottom-3 w-24 h-24 text-white/10 group-hover:scale-110 group-hover:text-white/15 transition-all duration-300 pointer-events-none" />

          {/* Small Box Footer */}
          <button
            onClick={() => setViewTab('raid')}
            className="w-full bg-rose-950/40 hover:bg-rose-950/60 text-rose-100 hover:text-white py-1.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5 border-t border-rose-500/20 transition-colors z-10"
          >
            <span>Inspect Portfolio RAID Log</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ADMINLTE v4: MAIN CARD (`card card-outline card-primary`)     */}
      {/* ============================================================== */}
      <div className="w-full bg-slate-900 rounded-xl shadow-xl border border-slate-800 overflow-hidden">
        {/* Card Header (`card-header`) */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-4">
          {/* Card Title (`card-title`) */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              {viewTab === 'gantt' ? (
                <Calendar className="w-4 h-4" />
              ) : viewTab === 'table' ? (
                <TableIcon className="w-4 h-4" />
              ) : (
                <ShieldAlert className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>
                  {viewTab === 'gantt'
                    ? 'Executive Gantt Timeline & Delivery Schedule'
                    : viewTab === 'table'
                    ? 'Strategic Initiatives Directory'
                    : 'Portfolio RAID Governance Matrix'}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-blue-400 border border-slate-700">
                  {displayedProjects.length}{' '}
                  {displayedProjects.length === 1 ? 'Initiative' : 'Initiatives'}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Department:{' '}
                <strong className="text-slate-200">
                  {departmentFilter === 'ALL' ? 'All Departments' : departmentFilter}
                </strong>{' '}
                • AdminLTE v4 Dashboard Interface
              </p>
            </div>
          </div>

          {/* Card Tools (`card-tools`) */}
          <div className="flex flex-wrap items-center gap-2.5 print-hide">
            {/* View Mode Segmented Controls */}
            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setViewTab('gantt')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  viewTab === 'gantt'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Gantt View</span>
              </button>
              <button
                onClick={() => setViewTab('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  viewTab === 'table'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Projects Table</span>
              </button>
              <button
                onClick={() => setViewTab('raid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  viewTab === 'raid'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>RAID Matrix</span>
              </button>
            </div>

            {/* Timeline Range Selector (Active in Gantt view) */}
            {viewTab === 'gantt' && (
              <div className="flex items-center space-x-1.5 text-xs text-slate-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="text-slate-500 font-semibold">Range:</span>
                <select
                  className="rounded bg-slate-900 border border-slate-700 text-white font-medium px-2 py-0.5 focus:outline-none"
                  value={displayStart}
                  onChange={(e) => onChangeDisplayStart(Number(e.target.value))}
                >
                  {ALL_MONTHS.map((m, i) => (
                    <option key={i} value={i} disabled={i > displayEnd}>
                      {m}
                    </option>
                  ))}
                </select>
                <span className="text-slate-600">&rarr;</span>
                <select
                  className="rounded bg-slate-900 border border-slate-700 text-white font-medium px-2 py-0.5 focus:outline-none"
                  value={displayEnd}
                  onChange={(e) => onChangeDisplayEnd(Number(e.target.value))}
                >
                  {ALL_MONTHS.map((m, i) => (
                    <option key={i} value={i} disabled={i < displayStart}>
                      {m}
                    </option>
                  ))}
                </select>
                <select
                  className="rounded bg-blue-950 border border-blue-700 text-blue-300 font-bold px-2 py-0.5 focus:outline-none"
                  value={displayYear}
                  onChange={(e) => onChangeDisplayYear(Number(e.target.value))}
                >
                  {[2024, 2025, 2026, 2027, 2028, 2029].map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Primary Action Button: Add New Project */}
            <button
              onClick={onAddProject}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ New Initiative</span>
            </button>
          </div>
        </div>

        {/* Card Body (`card-body`) */}
        {viewTab === 'gantt' ? (
          /* ============================================================== */
          /* 1. GANTT TIMELINE VIEW                                         */
          /* ============================================================== */
          <div className="w-full relative overflow-x-auto">
            {/* Timeline Month Headers */}
            <div className="flex w-full bg-slate-950 text-slate-300 sticky top-0 z-20 border-b border-slate-800 shadow-xs min-w-[760px]">
              <div className="w-1/4 p-3 font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center">
                Portfolio Projects
              </div>
              <div className="w-3/4 flex relative">
                {visibleMonthsList.map((month, index) => (
                  <div
                    key={index}
                    className="flex-1 text-center py-2 flex flex-col items-center justify-center border-l border-slate-800/60 first:border-l-0"
                  >
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-200">
                      {month}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {displayYear}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rows Container */}
            <div className="flex flex-col relative w-full min-w-[760px]">
              {/* Vertical Red Marker for Today */}
              {redLinePercent >= 0 && (
                <div
                  className="absolute top-0 bottom-0 border-l-2 border-rose-500/90 border-dashed z-40 pointer-events-none"
                  style={{ left: `calc(25% + ${redLinePercent * 0.75}%)` }}
                  title="Today"
                >
                  <span className="absolute -top-1 -left-1.5 w-3 h-3 bg-rose-500 rounded-full shadow-md animate-pulse"></span>
                </div>
              )}

              {displayedProjects.length === 0 ? (
                <div className="p-12 text-center text-slate-500 italic">
                  No projects found in this department filter. Click &ldquo;Add New Initiative&rdquo; above.
                </div>
              ) : (
                displayedProjects.map((project, index) => {
                  const isKeyProject = project.projectType === 'Key Project';
                  const rowBg =
                    index % 2 === 0
                      ? isKeyProject
                        ? 'bg-amber-950/15'
                        : 'bg-slate-900'
                      : isKeyProject
                      ? 'bg-amber-950/25'
                      : 'bg-slate-850/60';

                  const milestoneActivities = project.activities.filter((a) => a.isMilestone);

                  return (
                    <div
                      key={project.id}
                      className={`flex w-full border-b border-slate-800/80 transition-colors group relative hover:z-30 print-avoid-break hover:bg-slate-800/50 ${rowBg}`}
                    >
                      {/* Key Project Indicator Bar */}
                      {isKeyProject && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500 z-30"></div>
                      )}

                      {/* Left Column: Project Name & Status */}
                      <div className="w-1/4 p-3.5 flex flex-col justify-between min-h-[5.5rem] bg-inherit z-20">
                        <div>
                          <div
                            className="font-semibold text-sm cursor-pointer text-slate-100 hover:text-blue-400 transition-colors leading-snug line-clamp-2 pr-1 flex items-start gap-1.5"
                            onClick={() => onSelectProject(project.id)}
                            title={`View ${project.name}`}
                          >
                            {isKeyProject && (
                              <Star className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400 mt-0.5" />
                            )}
                            <span>{project.name}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-medium mt-1">
                            {project.department || 'Infra & Ops'}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/40">
                          <div className="print-hide">
                            <ProjectStatusDropdown
                              status={project.overallStatus}
                              onChange={(status) => onUpdateProjectStatus(project.id, status)}
                              size="sm"
                            />
                          </div>

                          <div className="flex items-center gap-1.5 print-hide">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectProject(project.id);
                              }}
                              className="text-slate-400 hover:text-blue-400 p-1 rounded hover:bg-slate-700/60 transition-colors"
                              title="Open Project Details"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Delete project "${project.name}"?`)) {
                                  onDeleteProject(project.id, project.name);
                                }
                              }}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-700/60 opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Timeline Gantt Bars */}
                      <div
                        className="w-3/4 relative flex-1 bg-inherit z-10 cursor-pointer"
                        onClick={() => onSelectProject(project.id)}
                      >
                        {milestoneActivities.map((activity) => {
                          const actYear = activity.startYear || 2026;
                          const styles = getBarStyles(
                            activity.startMonth,
                            activity.duration,
                            actYear
                          );
                          if (styles.display === 'none') return null;

                          const startAbs = actYear * 12 + activity.startMonth;
                          const endAbs = startAbs + activity.duration;
                          const startY = Math.floor(startAbs / 12);
                          const startM = ((Math.floor(startAbs) % 12) + 12) % 12;
                          const endTouchAbs = Math.max(startAbs, endAbs - 0.05);
                          const endY = Math.floor(endTouchAbs / 12);
                          const endM = ((Math.floor(endTouchAbs) % 12) + 12) % 12;
                          const isHovered = hoveredActivity === activity.id;
                          const isNearTop = index < 2;
                          const leftPercentNum = parseFloat(styles.left || '0');
                          const tooltipHAlign =
                            leftPercentNum < 12
                              ? 'left-0'
                              : leftPercentNum > 75
                              ? 'right-0'
                              : 'left-1/2 -translate-x-1/2';
                          const tooltipVAlign = isNearTop
                            ? 'top-full mt-2.5'
                            : 'bottom-full mb-2.5';

                          return (
                            <div
                              key={activity.id}
                              onMouseEnter={() => setHoveredActivity(activity.id)}
                              onMouseLeave={() => setHoveredActivity(null)}
                              className={`absolute top-1/2 -translate-y-1/2 h-7 rounded-sm shadow-xs transition-all duration-150 cursor-pointer ${
                                STATUS_COLORS[activity.status]
                              } ${isHovered ? 'brightness-125 z-40 scale-y-110 ring-2 ring-white/50' : 'z-20'}`}
                              style={{
                                left: styles.left,
                                width: `calc(${styles.width} - 2px)`
                              }}
                            >
                              <div className="w-full h-full flex items-center px-2 overflow-hidden">
                                <span className="text-[10px] font-bold text-white truncate drop-shadow-xs">
                                  {activity.name}
                                </span>
                              </div>

                              {/* Tooltip on hover */}
                              {isHovered && (
                                <div
                                  className={`absolute ${tooltipVAlign} ${tooltipHAlign} bg-slate-950 text-white text-xs rounded-lg py-2 px-3 shadow-2xl border border-slate-700 whitespace-nowrap z-50 pointer-events-none print-hide animate-in fade-in zoom-in-95 duration-100`}
                                >
                                  <div className="font-bold text-slate-100 text-xs">
                                    {activity.name}
                                  </div>
                                  <div className="text-[11px] text-slate-400 mt-0.5">
                                    {ALL_MONTHS[startM]} {startY} &rarr; {ALL_MONTHS[endM]} {endY} ({activity.duration.toFixed(1)} mos)
                                  </div>
                                  <div className="text-[11px] text-blue-300 mt-0.5">
                                    Status:{' '}
                                    <span className="font-semibold text-white">
                                      {activity.status}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : viewTab === 'table' ? (
          /* ============================================================== */
          /* 2. ADMINLTE v4: PROJECTS DATA TABLE                           */
          /* ============================================================== */
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 divide-y divide-slate-800">
              <thead className="bg-slate-950/80 text-[11px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-3 px-4">Initiative Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Leadership (PM / Sponsor)</th>
                  <th className="py-3 px-4">Budget &amp; Spend</th>
                  <th className="py-3 px-4">Milestones</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {displayedProjects.map((p) => {
                  const completedM = (p.activities || []).filter(
                    (a) => a.isMilestone && a.status === 'Completed'
                  ).length;
                  const totalM = (p.activities || []).filter((a) => a.isMilestone).length;
                  const mRate = totalM > 0 ? (completedM / totalM) * 100 : 0;

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                      onClick={() => onSelectProject(p.id)}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-white text-sm flex items-center gap-1.5">
                          {p.projectType === 'Key Project' && (
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                          )}
                          <span>{p.name}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                          {p.objective}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-300">
                        {p.department}
                      </td>
                      <td className="py-3 px-4 text-[11px]">
                        <div className="text-white font-medium">{p.manager || 'Samuel Lim'}</div>
                        <div className="text-slate-400 text-[10px]">
                          Sponsor: {p.sponsor || 'Jeffrey Toh'}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold font-mono text-white">
                          {p.actualSpend}{' '}
                          <span className="text-slate-400 font-normal">/ {p.budget}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-1.5 rounded-full"
                              style={{ width: `${mRate}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">
                            {completedM}/{totalM}
                          </span>
                        </div>
                      </td>
                      <td
                        className="py-3 px-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ProjectStatusDropdown
                          status={p.overallStatus}
                          onChange={(st) => onUpdateProjectStatus(p.id, st)}
                          size="sm"
                        />
                      </td>
                      <td
                        className="py-3 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectProject(p.id)}
                            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-300 font-semibold text-[11px] transition-colors"
                          >
                            Details &rarr;
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* ============================================================== */
          /* 3. ADMINLTE v4: PORTFOLIO RAID MATRIX                         */
          /* ============================================================== */
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 divide-y divide-slate-800">
              <thead className="bg-slate-950/80 text-[11px] uppercase font-bold text-slate-400">
                <tr>
                  <th className="py-3 px-4">Initiative</th>
                  <th className="py-3 px-4">RAID Type</th>
                  <th className="py-3 px-4 w-1/3">Description &amp; Impact</th>
                  <th className="py-3 px-4 w-1/3">Mitigation &amp; Treatment Action</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {displayedProjects.flatMap((p) =>
                  (p.raidItems || []).map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                      onClick={() => onSelectProject(p.id)}
                    >
                      <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                        {p.name}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            RAID_STYLES[r.type] || 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {r.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-200">{r.description}</td>
                      <td className="py-3 px-4 text-slate-400">
                        {r.treatmentAction || 'Standard continuous governance tracking.'}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-300">{r.owner}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.status === 'Open'
                              ? 'bg-amber-950/80 text-amber-300 border border-amber-600/50'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Card Footer (`card-footer`) */}
        <div className="p-3.5 border-t border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 print-hide">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-white">{displayedProjects.length}</strong> of{' '}
              <strong className="text-white">{projects.length}</strong> Total Initiatives
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-500">
              Today marker indicator is active across {visibleMonthsList.length} months visible
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenReportModal && (
              <button
                onClick={onOpenReportModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-300 bg-rose-950/40 border border-rose-800/50 hover:bg-rose-900/60 transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Executive Report</span>
              </button>
            )}
            <button
              onClick={onAddProject}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-300 bg-slate-800 hover:bg-blue-600 hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Initiative</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
