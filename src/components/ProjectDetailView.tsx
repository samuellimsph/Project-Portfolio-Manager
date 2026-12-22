import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Star,
  RotateCw,
  HelpCircle,
  Users,
  Coins,
  Target,
  ListChecks,
  PlusCircle,
  MessageSquare,
  PenSquare,
  Trash2,
  ChevronDown,
  Calendar,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  Project,
  Activity,
  RaidItem,
  Task,
  ProjectStatus,
  ProjectType,
  TimeView,
  RaidType,
  RaidStatus,
  TaskStatus
} from '../types';
import {
  ALL_MONTHS,
  STATUS_COLORS,
  TASK_STATUS_STYLES,
  RAID_STYLES,
  formatDateStr,
  formatShortDate,
  getStartOfWeek,
  getEndOfWeek,
  getStartOfMonth,
  getEndOfMonth
} from '../utils/constants';
import { TaskStatusDropdown } from './TaskStatusDropdown';
import { RaidStatusDropdown } from './RaidStatusDropdown';
import { ProjectStatusDropdown } from './ProjectStatusDropdown';

interface ProjectDetailViewProps {
  project: Project;
  displayYear: number;
  displayStart: number;
  displayEnd: number;
  onBack: () => void;
  onUpdateProjectField: (field: keyof Project, value: any) => void;
  onOpenDetailsModal: () => void;
  onOpenFinancialsModal: () => void;
  onOpenScopeModal: () => void;
  onOpenActivityModal: (activity: Activity | null) => void;
  onDeleteActivity: (activityId: string, name: string) => void;
  onOpenTaskModal: (task: Task | null) => void;
  onSaveTask: (task: Task) => void;
  onDeleteTask: (taskId: string, name: string) => void;
  onOpenRaidModal: (item: RaidItem | null) => void;
  onSaveRaidItem: (item: RaidItem) => void;
  onDeleteRaidItem: (raidId: string, type: string) => void;
  onOpenActivityComments: (activity: Activity) => void;
  onOpenRaidComments: (item: RaidItem) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  displayYear,
  displayStart,
  displayEnd,
  onBack,
  onUpdateProjectField,
  onOpenDetailsModal,
  onOpenFinancialsModal,
  onOpenScopeModal,
  onOpenActivityModal,
  onDeleteActivity,
  onOpenTaskModal,
  onSaveTask,
  onDeleteTask,
  onOpenRaidModal,
  onSaveRaidItem,
  onDeleteRaidItem,
  onOpenActivityComments,
  onOpenRaidComments
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(project.name);
  const [timeView, setTimeView] = useState<TimeView>('WEEK');
  const [raidFilter, setRaidFilter] = useState<string>('ALL');
  const [hoveredActivity, setHoveredActivity] = useState<string | null>(null);
  const [tooltipState, setTooltipState] = useState<{
    activity: Activity;
    rect: DOMRect;
    parentName?: string;
    isEpic: boolean;
    isStory: boolean;
    isTask: boolean;
  } | null>(null);

  // Automatically dismiss tooltip when window or container scrolls
  useEffect(() => {
    const handleScroll = () => {
      setTooltipState(null);
      setHoveredActivity(null);
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const handleTitleSave = () => {
    if (tempTitle.trim()) {
      onUpdateProjectField('name', tempTitle.trim());
    }
    setIsEditingTitle(false);
  };

  // Dynamic Timeline State & Calculation
  const [timelineRangeMode, setTimelineRangeMode] = useState<'AUTO' | 'FIXED_YEAR'>('AUTO');
  const [customYear, setCustomYear] = useState<number>(displayYear);

  const dynamicTimeline = useMemo(() => {
    let minAbs = (timelineRangeMode === 'FIXED_YEAR' ? customYear : displayYear) * 12 + 0;
    let maxAbs = (timelineRangeMode === 'FIXED_YEAR' ? customYear : displayYear) * 12 + 11;

    if (timelineRangeMode === 'AUTO' && project.activities && project.activities.length > 0) {
      project.activities.forEach((act) => {
        const y = act.startYear || displayYear;
        const startAbs = Math.floor(y * 12 + act.startMonth);
        const endAbsFloat = y * 12 + act.startMonth + act.duration;
        // Last month index touched by the activity:
        const endTouchAbs = Math.max(startAbs, Math.floor(endAbsFloat - 0.05));

        if (startAbs < minAbs) minAbs = startAbs;
        if (endTouchAbs > maxAbs) maxAbs = endTouchAbs;
      });
    }

    const months: Array<{
      name: string;
      year: number;
      monthIndex: number;
      absIndex: number;
    }> = [];

    for (let abs = minAbs; abs <= maxAbs; abs++) {
      const year = Math.floor(abs / 12);
      const monthIndex = ((abs % 12) + 12) % 12;
      months.push({
        name: ALL_MONTHS[monthIndex],
        year,
        monthIndex,
        absIndex: abs
      });
    }

    // List of distinct years involved
    const yearsSet = new Set<number>([displayYear]);
    project.activities.forEach((act) => {
      const y = act.startYear || displayYear;
      yearsSet.add(y);
      const endY = y + Math.floor((act.startMonth + act.duration) / 12);
      yearsSet.add(endY);
    });

    return {
      minAbs,
      maxAbs,
      totalMonths: months.length,
      months,
      yearsList: Array.from(yearsSet).sort((a, b) => a - b)
    };
  }, [project.activities, displayYear, timelineRangeMode, customYear]);

  // Hierarchical Jira WBS Structure:
  // Level 1 = EPIC
  // Level 2 = STORY (tagged to EPIC)
  // Level 3 = TASK (tagged to STORY)
  const sortedActivities = useMemo(() => {
    const rawActs = project.activities || [];
    if (rawActs.length === 0) return [];

    // Helper to normalize level: 0 -> 1 (legacy Epic), 1 = Epic, 2 = Story, 3 = Task
    const normalizeLevel = (lvl: number | undefined): number => {
      if (lvl === undefined || lvl === null || lvl === 0) return 1;
      if (lvl === 1 || lvl === 2 || lvl === 3) return lvl;
      return 1;
    };

    const epics: Activity[] = [];
    const stories: Activity[] = [];
    const tasks: Activity[] = [];
    const others: Activity[] = [];

    rawActs.forEach((act) => {
      const lvl = normalizeLevel(act.level);
      if (lvl === 1) {
        epics.push(act);
      } else if (lvl === 2) {
        stories.push(act);
      } else if (lvl === 3) {
        tasks.push(act);
      } else {
        others.push(act);
      }
    });

    const epicIds = new Set(epics.map((e) => e.id));
    const storiesByEpicId: Record<string, Activity[]> = {};
    const unparentedStories: Activity[] = [];

    // Stories tagged to an existing Epic go under that Epic; otherwise they are unparented
    stories.forEach((story) => {
      if (story.parentActivityId && epicIds.has(story.parentActivityId)) {
        if (!storiesByEpicId[story.parentActivityId]) {
          storiesByEpicId[story.parentActivityId] = [];
        }
        storiesByEpicId[story.parentActivityId].push(story);
      } else {
        unparentedStories.push(story);
      }
    });

    const storyIds = new Set(stories.map((s) => s.id));
    const tasksByStoryId: Record<string, Activity[]> = {};
    const unparentedTasks: Activity[] = [];

    // Tasks tagged to an existing Story go under that Story; otherwise they are unparented
    tasks.forEach((task) => {
      if (task.parentActivityId && storyIds.has(task.parentActivityId)) {
        if (!tasksByStoryId[task.parentActivityId]) {
          tasksByStoryId[task.parentActivityId] = [];
        }
        tasksByStoryId[task.parentActivityId].push(task);
      } else {
        unparentedTasks.push(task);
      }
    });

    const ordered: Activity[] = [];

    // 1. Traverse each Epic -> child Stories -> child Tasks
    epics.forEach((epic) => {
      ordered.push(epic);
      const childStories = storiesByEpicId[epic.id] || [];
      childStories.forEach((story) => {
        ordered.push(story);
        const childTasks = tasksByStoryId[story.id] || [];
        childTasks.forEach((task) => {
          ordered.push(task);
        });
      });
    });

    // 2. Append unparented stories and their child tasks
    unparentedStories.forEach((story) => {
      ordered.push(story);
      const childTasks = tasksByStoryId[story.id] || [];
      childTasks.forEach((task) => {
        ordered.push(task);
      });
    });

    // 3. Append unparented tasks
    unparentedTasks.forEach((task) => {
      ordered.push(task);
    });

    // 4. Append any other items
    others.forEach((other) => {
      ordered.push(other);
    });

    // 5. Fail-safe: ensure every single activity from rawActs is preserved in the list
    const orderedIds = new Set(ordered.map((a) => a.id));
    rawActs.forEach((act) => {
      if (!orderedIds.has(act.id)) {
        ordered.push(act);
      }
    });

    return ordered;
  }, [project.activities]);

  // Red marker for Today
  const getRedLinePosition = (): number => {
    const now = new Date();
    const currentAbs = now.getFullYear() * 12 + now.getMonth();
    const currentDay = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    if (
      currentAbs < dynamicTimeline.minAbs ||
      currentAbs > dynamicTimeline.maxAbs
    ) {
      return -1;
    }

    const monthOffset = currentAbs - dynamicTimeline.minAbs;
    const exactMonthFloat = monthOffset + currentDay / daysInMonth;
    return (exactMonthFloat / dynamicTimeline.totalMonths) * 100;
  };

  const redLinePercent = getRedLinePosition();

  const getBarStyles = (startMonth: number, duration: number, startYear: number) => {
    const absoluteActivityStart = startYear * 12 + startMonth;
    const absoluteActivityEnd = absoluteActivityStart + duration;
    const minDisplayAbs = dynamicTimeline.minAbs;
    const maxDisplayAbs = dynamicTimeline.maxAbs + 1;
    const totalMonths = dynamicTimeline.totalMonths;

    if (
      absoluteActivityEnd <= minDisplayAbs ||
      absoluteActivityStart >= maxDisplayAbs
    ) {
      return { display: 'none' };
    }

    const visibleStart = Math.max(absoluteActivityStart, minDisplayAbs);
    const visibleEnd = Math.min(absoluteActivityEnd, maxDisplayAbs);

    const leftPercent = ((visibleStart - minDisplayAbs) / totalMonths) * 100;
    const widthPercent = ((visibleEnd - visibleStart) / totalMonths) * 100;

    return {
      left: `${leftPercent}%`,
      width: `${Math.max(widthPercent, 1.0)}%`
    };
  };

  const formatActivityDateRange = (act: Activity) => {
    const actYear = act.startYear || displayYear;
    const startAbs = actYear * 12 + act.startMonth;
    const endAbs = startAbs + act.duration;

    const startY = Math.floor(startAbs / 12);
    const startM = ((Math.floor(startAbs) % 12) + 12) % 12;

    const endTouchAbs = Math.max(startAbs, endAbs - 0.05);
    const endY = Math.floor(endTouchAbs / 12);
    const endM = ((Math.floor(endTouchAbs) % 12) + 12) % 12;

    return `${ALL_MONTHS[startM]} ${startY} → ${ALL_MONTHS[endM]} ${endY} (${act.duration.toFixed(1)} mos)`;
  };

  // Task filtering (This Week / Last Week or This Month / Last Month)
  const now = new Date();
  const taskList = project.tasks || [];

  let currentPeriodStart: number;
  let currentPeriodEnd: number;
  let lastPeriodStart: number;
  let lastPeriodEnd: number;
  let currentHeader: string;
  let lastHeader: string;

  if (timeView === 'WEEK') {
    currentPeriodStart = getStartOfWeek(now);
    currentPeriodEnd = getEndOfWeek(now);
    const lastWeekDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    lastPeriodStart = getStartOfWeek(lastWeekDate);
    lastPeriodEnd = getEndOfWeek(lastWeekDate);
    currentHeader = 'THIS WEEK';
    lastHeader = 'LAST WEEK';
  } else {
    currentPeriodStart = getStartOfMonth(now);
    currentPeriodEnd = getEndOfMonth(now);
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    lastPeriodStart = getStartOfMonth(lastMonthDate);
    lastPeriodEnd = getEndOfMonth(lastMonthDate);
    currentHeader = 'THIS MONTH';
    lastHeader = 'LAST MONTH';
  }

  const currentTasks = taskList
    .filter((t) => {
      const d = new Date(t.date).getTime();
      return d >= currentPeriodStart && d <= currentPeriodEnd;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const lastTasks = taskList
    .filter((t) => {
      const d = new Date(t.date).getTime();
      return d >= lastPeriodStart && d <= lastPeriodEnd;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const filteredRaid = (project.raidItems || []).filter(
    (item) => raidFilter === 'ALL' || item.type === raidFilter
  );

  return (
    <div className="w-full flex flex-col space-y-4 pb-12 relative">
      {/* 1. Header Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-slate-900 p-4 rounded-xl shadow-xl border border-slate-800 relative z-30 print-avoid-break">
        <button
          onClick={onBack}
          className="text-slate-300 hover:text-white transition-colors px-3 py-1.5 border border-slate-700 rounded-lg hover:bg-slate-800 flex items-center gap-1.5 text-xs font-semibold print-hide"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </button>

        <div className="w-px h-6 bg-slate-800 mx-1 print-hide"></div>

        {/* Project Name Editing */}
        {isEditingTitle ? (
          <div className="flex items-center gap-2 flex-1 max-w-xl">
            <input
              type="text"
              className="text-lg font-bold px-3 py-1 rounded-lg bg-slate-800 border border-blue-500 text-white w-full focus:outline-none"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
              autoFocus
            />
            <button
              onClick={handleTitleSave}
              className="px-3 py-1 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg"
            >
              Save
            </button>
          </div>
        ) : (
          <div className="flex items-center group flex-1 space-x-3 min-w-0">
            <h2 className="text-xl font-bold text-white tracking-tight truncate">
              {project.name}
            </h2>

            <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider rounded-md border border-slate-700 shrink-0">
              {project.department || 'Infra & Ops'}
            </span>

            {/* Project Type Badge/Selector */}
            <div className="relative group/type shrink-0">
              <select
                className="appearance-none outline-none cursor-pointer text-[10px] font-bold uppercase tracking-wider rounded-md py-1 pl-6 pr-6 border border-slate-700 bg-slate-800 text-amber-300 hover:border-amber-600 transition-colors"
                value={project.projectType || ''}
                onChange={(e) => onUpdateProjectField('projectType', e.target.value as ProjectType)}
              >
                <option value="" disabled className="bg-slate-900 text-slate-400">
                  Select Type...
                </option>
                <option value="Key Project" className="bg-slate-900 text-amber-400">
                  KEY PROJECT
                </option>
                <option value="BAU Project" className="bg-slate-900 text-slate-300">
                  BAU PROJECT
                </option>
              </select>
              <Star className="w-3 h-3 text-amber-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none fill-amber-400" />
              <ChevronDown className="w-3 h-3 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none print-hide" />
            </div>

            <button
              onClick={() => {
                setTempTitle(project.name);
                setIsEditingTitle(true);
              }}
              className="text-slate-400 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-full hover:bg-slate-800 print-hide"
              title="Edit Project Title"
            >
              <PenSquare className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Project Overall Status Dropdown */}
        <div className="ml-auto shrink-0 print-hide">
          <ProjectStatusDropdown
            status={project.overallStatus}
            onChange={(newStatus) => onUpdateProjectField('overallStatus', newStatus)}
            size="md"
          />
        </div>
      </div>

      {/* 2. Executive Metadata Cards */}
      <div className="w-full flex flex-col space-y-4 relative z-20 print-avoid-break">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Team & Governance */}
          <div className="flex-[2] bg-slate-900 p-5 rounded-xl shadow-lg border border-slate-800 relative group hover:border-slate-700 transition-colors">
            <button
              onClick={onOpenDetailsModal}
              className="absolute top-3.5 right-3.5 text-slate-400 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-1.5 rounded-lg print-hide"
              title="Edit Governance"
            >
              <PenSquare className="w-4 h-4" />
            </button>
            <div className="flex items-center mb-4 pb-3 border-b border-slate-800">
              <Users className="w-4 h-4 text-blue-400 mr-2" />
              <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                Team &amp; Governance
              </h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="text-slate-500 mb-1 text-[10px] uppercase font-semibold tracking-wider">
                  Sponsor
                </p>
                <p className="font-semibold text-slate-100">{project.sponsor || '-'}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1 text-[10px] uppercase font-semibold tracking-wider">
                  Project Manager
                </p>
                <p className="font-semibold text-slate-100">{project.manager || '-'}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1 text-[10px] uppercase font-semibold tracking-wider">
                  Technical Lead
                </p>
                <p className="font-semibold text-slate-100">{project.techLead || '-'}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1 text-[10px] uppercase font-semibold tracking-wider">
                  Department
                </p>
                <p className="font-semibold text-slate-100">{project.department || '-'}</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/60">
              <p className="text-slate-500 mb-1 text-[10px] uppercase font-semibold tracking-wider">
                Team Members
              </p>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                {project.teamMembers || 'No specific team members designated.'}
              </p>
            </div>
          </div>

          {/* Financials Card */}
          <div className="flex-1 bg-slate-900 p-5 rounded-xl shadow-lg border border-slate-800 relative group hover:border-slate-700 transition-colors">
            <button
              onClick={onOpenFinancialsModal}
              className="absolute top-3.5 right-3.5 text-slate-400 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-1.5 rounded-lg print-hide"
              title="Edit Financials"
            >
              <PenSquare className="w-4 h-4" />
            </button>
            <div className="flex items-center mb-4 pb-3 border-b border-slate-800">
              <Coins className="w-4 h-4 text-emerald-400 mr-2" />
              <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                Financials
              </h3>
            </div>
            <div className="flex justify-around items-center h-28">
              <div className="text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5">
                  Budget
                </p>
                <p className="font-mono text-2xl font-black text-slate-100">
                  {project.budget || '$0'}
                </p>
              </div>
              <div className="w-px bg-slate-800 h-14"></div>
              <div className="text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5">
                  Actual Spend
                </p>
                <p className="font-mono text-2xl font-black text-blue-400">
                  {project.actualSpend || '$0'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Objective & Scope Card */}
        <div className="w-full bg-slate-900 p-5 rounded-xl shadow-lg border border-slate-800 relative group hover:border-slate-700 transition-colors">
          <button
            onClick={onOpenScopeModal}
            className="absolute top-3.5 right-3.5 text-slate-400 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-1.5 rounded-lg print-hide"
            title="Edit Scope"
          >
            <PenSquare className="w-4 h-4" />
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center mb-2.5 pb-2 border-b border-slate-800">
                <Target className="w-4 h-4 text-blue-400 mr-2" />
                <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                  Strategic Objective
                </h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {project.objective || 'No objective statement defined.'}
              </p>
            </div>
            <div>
              <div className="flex items-center mb-2.5 pb-2 border-b border-slate-800">
                <ListChecks className="w-4 h-4 text-blue-400 mr-2" />
                <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">
                  Scope Deliverables
                </h3>
              </div>
              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {project.scope || 'No scope deliverables defined.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Work Breakdown Activities (Gantt Chart) */}
      <div className="w-full bg-slate-900 rounded-xl shadow-xl border border-slate-800 flex flex-col relative overflow-hidden mt-4 z-20 print-avoid-break">
        {/* WBS Top Control Header */}
        <div className="flex flex-wrap items-center justify-between px-3.5 py-2.5 bg-slate-950 border-b border-slate-800 gap-2.5 z-30">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-300">
              Work Breakdown Structure (Activities)
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-blue-950/40 text-blue-300 border border-blue-900/60 shadow-sm">
              <Calendar className="w-3 h-3 text-blue-400" />
              <span>
                {dynamicTimeline.months[0]?.name} {dynamicTimeline.months[0]?.year} &ndash;{' '}
                {dynamicTimeline.months[dynamicTimeline.months.length - 1]?.name}{' '}
                {dynamicTimeline.months[dynamicTimeline.months.length - 1]?.year}
              </span>
              <span className="text-slate-400 font-mono text-[10px]">
                ({dynamicTimeline.totalMonths} mos)
              </span>
            </span>
          </div>

          {/* Timeline Range View Controls */}
          <div className="flex items-center gap-2 text-xs print-hide">
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">Timeline:</span>
            <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-[11px]">
              <button
                onClick={() => setTimelineRangeMode('AUTO')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  timelineRangeMode === 'AUTO'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Automatically fit all activity start and end dates (e.g. Dec 2026 to Jan 2027)"
              >
                Dynamic Auto-Fit
              </button>
              <button
                onClick={() => {
                  setTimelineRangeMode('FIXED_YEAR');
                  setCustomYear(displayYear);
                }}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  timelineRangeMode === 'FIXED_YEAR' && customYear === displayYear
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={`Lock to ${displayYear}`}
              >
                {displayYear}
              </button>
              {dynamicTimeline.yearsList
                .filter((y) => y !== displayYear)
                .map((y) => (
                  <button
                    key={y}
                    onClick={() => {
                      setTimelineRangeMode('FIXED_YEAR');
                      setCustomYear(y);
                    }}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                      timelineRangeMode === 'FIXED_YEAR' && customYear === y
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title={`Lock to ${y}`}
                  >
                    {y}
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Scrollable Timeline Grid */}
        <div className="w-full overflow-x-auto">
          <div
            className="flex flex-col relative"
            style={{
              minWidth: `${Math.max(920, 320 + dynamicTimeline.totalMonths * 62)}px`
            }}
          >
            {/* Timeline Column Headers */}
            <div className="flex w-full bg-slate-950 text-slate-300 sticky top-0 z-20 border-b border-slate-800 shadow-md">
              <div className="w-[320px] shrink-0 p-3 font-semibold border-r border-slate-800 text-xs uppercase tracking-wider text-slate-400 flex items-center justify-between sticky left-0 z-30 bg-slate-950">
                <span>Activity Name</span>
              </div>
              <div className="flex-1 flex relative">
                {dynamicTimeline.months.map((m) => {
                  const isNewYear = m.year !== displayYear;
                  return (
                    <div
                      key={`${m.year}-${m.monthIndex}`}
                      className={`flex-1 text-center py-2 flex flex-col items-center justify-center transition-colors ${
                        isNewYear ? 'bg-blue-950/20' : ''
                      }`}
                    >
                      <span
                        className={`font-bold text-xs uppercase tracking-wider ${
                          isNewYear ? 'text-blue-300' : 'text-slate-200'
                        }`}
                      >
                        {m.name}
                      </span>
                      <span
                        className={`text-[10px] font-mono mt-0.5 ${
                          isNewYear ? 'text-blue-400 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {m.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Activity rows */}
            <div className="flex flex-col relative w-full pb-12">
              {/* Red marker for Today */}
              {redLinePercent >= 0 && (
                <div className="absolute top-0 bottom-0 left-[320px] right-0 pointer-events-none z-40">
                  <div
                    className="absolute top-0 bottom-0 border-l-2 border-rose-500/90 border-dashed pointer-events-none"
                    style={{ left: `${redLinePercent}%` }}
                    title="Current Date"
                  >
                    <span className="absolute -top-1 -left-1.5 w-3 h-3 bg-rose-500 rounded-full shadow-md animate-pulse"></span>
                  </div>
                </div>
              )}

              {/* Background vertical column tint across all rows (no vertical borders) */}
              <div className="absolute top-0 bottom-0 left-[320px] right-0 flex pointer-events-none z-0">
                {dynamicTimeline.months.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 h-full ${
                      m.year !== displayYear ? 'bg-blue-950/10' : ''
                    }`}
                  />
                ))}
              </div>

              {sortedActivities.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs italic">
                  No activities added yet. Click &ldquo;Add Activity&rdquo; below.
                </div>
              ) : (
                sortedActivities.map((activity, index) => {
                  const actYear = activity.startYear || displayYear;
                  const styles = getBarStyles(activity.startMonth, activity.duration, actYear);
                  const isHovered = hoveredActivity === activity.id;
                  const commentCount = activity.comments?.length || 0;
                  const rowBg = index % 2 === 0 ? 'bg-slate-900' : 'bg-slate-850/60';

                  // Normalize Jira breakdown level: 1 = Epic, 2 = Story, 3 = Task
                  const rawLevel = activity.level === undefined ? 1 : activity.level;
                  const currentLevel = rawLevel === 0 ? 1 : rawLevel;
                  const isEpic = currentLevel === 1;
                  const isStory = currentLevel === 2;
                  const isTask = currentLevel === 3;

                  // Indentation width: 0 for Epic, 1.25rem for Story, 2.5rem for Task
                  const indentRem = isEpic ? 0 : isStory ? 1.25 : 2.5;

                  // For top rows (index 0, 1), flip tooltip downward to prevent clipping by top headers/scroll container
                  const isNearTop = index < 2;
                  const leftPercentNum = parseFloat(styles.left || '0');
                  const tooltipHAlign =
                    leftPercentNum < 12
                      ? 'left-0'
                      : leftPercentNum > 75
                      ? 'right-0'
                      : 'left-1/2 -translate-x-1/2';
                  const tooltipVAlign = isNearTop ? 'top-full mt-2.5' : 'bottom-full mb-2.5';

                  // Find parent activity name if tagged
                  const parentActivity = activity.parentActivityId
                    ? project.activities.find((a) => a.id === activity.parentActivityId)
                    : null;

                  return (
                    <div
                      key={activity.id}
                      className={`flex w-full border-b border-slate-800/80 group relative ${
                        isHovered ? 'z-40 bg-slate-800/60' : 'hover:z-30 hover:bg-slate-800/50'
                      } transition-colors ${rowBg}`}
                    >
                      {/* Left Column (Sticky on Horizontal Scroll) */}
                      <div className="w-[320px] shrink-0 p-2.5 min-h-[56px] border-r border-slate-800 flex justify-between items-center gap-2 z-20 bg-inherit sticky left-0 shadow-[1px_0_0_0_rgba(30,41,59,1)]">
                        <div
                          onClick={() => onOpenActivityModal(activity)}
                          className="flex flex-col flex-1 min-w-0 cursor-pointer group/title hover:opacity-90 transition-opacity"
                          style={{ paddingLeft: `${indentRem}rem` }}
                          title="Click to edit activity"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                            {/* Jira Level Badge */}
                            {isEpic && (
                              <span className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-800/60 leading-none shrink-0">
                                EPIC
                              </span>
                            )}
                            {isStory && (
                              <span className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/60 leading-none shrink-0">
                                STORY
                              </span>
                            )}
                            {isTask && (
                              <span className="text-[8.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 leading-none shrink-0">
                                TASK
                              </span>
                            )}
                            <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">
                              {activity.category}
                            </span>
                          </div>

                          <span
                            className={`text-xs break-words leading-tight group-hover/title:text-blue-300 transition-colors ${
                              isEpic
                                ? 'font-bold text-white'
                                : isStory
                                ? 'font-semibold text-slate-200'
                                : 'font-normal text-slate-300'
                            }`}
                          >
                            {activity.name}
                          </span>

                          {/* Tagged Parent Indicator */}
                          {parentActivity && (
                            <span className="text-[9px] text-slate-400/90 truncate mt-0.5 flex items-center gap-1 font-mono">
                              <span className="text-slate-600">↳</span>
                              <span className="text-slate-500">{isStory ? 'Epic:' : 'Story:'}</span>
                              <span className="text-slate-300 truncate">{parentActivity.name}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-1 shrink-0 print-hide">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenActivityComments(activity);
                            }}
                            className={`w-6 h-6 rounded text-slate-400 hover:bg-slate-700 hover:text-blue-400 flex items-center justify-center transition-colors relative ${
                              commentCount > 0 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                            title="Discuss Activity"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {commentCount > 0 && (
                              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] font-bold px-1 rounded-full leading-none py-0.5">
                                {commentCount}
                              </span>
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Delete activity "${activity.name}"?`)) {
                                onDeleteActivity(activity.id, activity.name);
                              }
                            }}
                            className="w-6 h-6 rounded text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-rose-950/60 hover:text-rose-400 flex items-center justify-center transition-colors"
                            title="Delete Activity"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Right Column (Timeline Gantt Bar) */}
                      <div className="flex-1 relative h-14 bg-inherit z-10">
                        {styles.display !== 'none' && (
                          <div
                            onMouseEnter={() => setHoveredActivity(activity.id)}
                            onMouseLeave={() => setHoveredActivity(null)}
                            className={`absolute top-1/2 -translate-y-1/2 h-10 rounded shadow-sm transition-all duration-150 cursor-pointer ${
                              STATUS_COLORS[activity.status]
                            } ${isHovered ? 'brightness-125 z-40 ring-2 ring-white/50' : 'z-20'}`}
                            style={{
                              left: styles.left,
                              width: `calc(${styles.width} - 2px)`
                            }}
                          >
                            <div className="w-full h-full flex items-center px-2 py-0.5 overflow-hidden">
                              <div className="w-full text-left line-clamp-2 leading-tight break-words">
                                <span className="text-[8.5px] font-bold uppercase opacity-85 mr-1 inline">
                                  [{isEpic ? 'EPIC' : isStory ? 'STORY' : 'TASK'}]
                                </span>
                                <span className="text-[10px] font-bold text-white drop-shadow-sm">
                                  {activity.name}
                                </span>
                              </div>
                            </div>

                            {/* Tooltip on hover */}
                            {isHovered && (
                              <div
                                className={`absolute ${tooltipVAlign} ${tooltipHAlign} bg-slate-950 text-white text-xs rounded-lg py-2 px-3 shadow-2xl border border-slate-700 whitespace-nowrap z-50 pointer-events-none print-hide animate-in fade-in zoom-in-95 duration-100`}
                              >
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[9px] font-bold uppercase px-1 py-0.2 rounded bg-slate-800 text-slate-300">
                                    {isEpic ? 'EPIC' : isStory ? 'STORY' : 'TASK'}
                                  </span>
                                  <span className="font-bold text-slate-100 text-xs truncate max-w-[200px]">
                                    {activity.name}
                                  </span>
                                </div>
                                {parentActivity && (
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    {isStory ? 'Tagged Epic: ' : 'Tagged Story: '}
                                    <span className="text-slate-200">{parentActivity.name}</span>
                                  </div>
                                )}
                                <div className="text-[11px] text-slate-400 mt-0.5">
                                  {formatActivityDateRange(activity)}
                                </div>
                                <div className="text-[11px] text-blue-300 mt-0.5">
                                  Status: <span className="font-semibold text-white">{activity.status}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-slate-800 bg-slate-950/80 z-10 relative print-hide">
          <button
            onClick={() => onOpenActivityModal(null)}
            className="text-blue-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Activity</span>
          </button>
        </div>
      </div>

      {/* 4. Action Items (Split-View: Last Week/Month vs This Week/Month) */}
      <div className="w-full bg-slate-900 rounded-xl shadow-xl border border-slate-800 flex flex-col relative overflow-hidden mt-4 z-20 print-avoid-break">
        <div className="flex w-full bg-slate-950 text-slate-300 border-b border-slate-800 items-center p-3 relative">
          <div className="font-bold text-xs uppercase tracking-wider text-slate-400">
            Action Items Tracker
          </div>

          <div className="flex-1 flex justify-center print-hide">
            <div className="flex items-center bg-slate-900 rounded-full p-0.5 border border-slate-800 shadow-inner">
              <button
                onClick={() => setTimeView('WEEK')}
                className={`px-3.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
                  timeView === 'WEEK'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setTimeView('MONTH')}
                className={`px-3.5 py-1 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
                  timeView === 'MONTH'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Month
              </button>
            </div>
          </div>

          <div className="flex justify-end print-hide ml-auto">
            <button
              onClick={() => onOpenTaskModal(null)}
              className="text-blue-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Action Item</span>
            </button>
          </div>
        </div>

        {/* Split view content */}
        <div className="flex flex-col md:flex-row w-full relative">
          {/* Left: Previous Period */}
          <div className="w-full md:w-1/2 flex flex-col border-b md:border-b-0 md:border-r border-slate-800">
            <div className="bg-slate-950/80 text-slate-400 border-b border-slate-800 py-2 text-center text-xs font-bold uppercase tracking-wider sticky top-0 z-10 shadow-sm">
              {lastHeader}
            </div>
            <div className="flex flex-col w-full min-h-[70px] bg-slate-900/40 flex-1 divide-y divide-slate-800/60">
              {lastTasks.length === 0 ? (
                <div className="p-6 text-center text-slate-500 italic text-xs">
                  No action items recorded for {lastHeader.toLowerCase()}.
                </div>
              ) : (
                lastTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex w-full group hover:bg-slate-800/60 transition-colors items-center py-2.5 pl-3 pr-4 text-xs"
                  >
                    <div className="w-16 shrink-0 text-slate-400 font-mono text-[11px]">
                      {formatShortDate(task.date)}
                    </div>
                    <div className="w-32 shrink-0 font-semibold text-slate-200 truncate pr-2" title={task.name}>
                      {task.name}
                    </div>
                    <div className="flex-1 text-slate-400 line-clamp-1 pr-2" title={task.details}>
                      {task.details || '-'}
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5">
                      <TaskStatusDropdown
                        status={task.status}
                        onChange={(newStatus) => onSaveTask({ ...task, status: newStatus })}
                      />
                      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity print-hide">
                        <button
                          onClick={() => onOpenTaskModal(task)}
                          className="w-5 h-5 text-slate-400 hover:text-white flex items-center justify-center rounded transition-colors"
                          title="Edit Task"
                        >
                          <PenSquare className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete task "${task.name}"?`)) {
                              onDeleteTask(task.id, task.name);
                            }
                          }}
                          className="w-5 h-5 text-slate-400 hover:text-rose-400 flex items-center justify-center rounded transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Current Period */}
          <div className="w-full md:w-1/2 flex flex-col">
            <div className="bg-slate-950/80 text-blue-400 border-b border-slate-800 py-2 text-center text-xs font-bold uppercase tracking-wider sticky top-0 z-10 shadow-sm">
              {currentHeader}
            </div>
            <div className="flex flex-col w-full min-h-[70px] bg-slate-900/60 flex-1 divide-y divide-slate-800/60">
              {currentTasks.length === 0 ? (
                <div className="p-6 text-center text-slate-500 italic text-xs">
                  No action items recorded for {currentHeader.toLowerCase()}.
                </div>
              ) : (
                currentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex w-full group hover:bg-slate-800/60 transition-colors items-center py-2.5 pl-3 pr-4 text-xs"
                  >
                    <div className="w-16 shrink-0 text-slate-400 font-mono text-[11px]">
                      {formatShortDate(task.date)}
                    </div>
                    <div className="w-32 shrink-0 font-semibold text-slate-200 truncate pr-2" title={task.name}>
                      {task.name}
                    </div>
                    <div className="flex-1 text-slate-400 line-clamp-1 pr-2" title={task.details}>
                      {task.details || '-'}
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5">
                      <TaskStatusDropdown
                        status={task.status}
                        onChange={(newStatus) => onSaveTask({ ...task, status: newStatus })}
                      />
                      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity print-hide">
                        <button
                          onClick={() => onOpenTaskModal(task)}
                          className="w-5 h-5 text-slate-400 hover:text-white flex items-center justify-center rounded transition-colors"
                          title="Edit Task"
                        >
                          <PenSquare className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete task "${task.name}"?`)) {
                              onDeleteTask(task.id, task.name);
                            }
                          }}
                          className="w-5 h-5 text-slate-400 hover:text-rose-400 flex items-center justify-center rounded transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. RAID Log Block */}
      <div className="w-full bg-slate-900 rounded-xl shadow-xl border border-slate-700/80 flex flex-col relative overflow-hidden mt-4 z-20 print-avoid-break">
        <div className="flex flex-wrap w-full bg-slate-950 text-slate-300 border-b border-slate-700/80 items-center px-4 py-3 gap-3 relative">
          <div className="font-bold text-xs uppercase tracking-wider text-slate-400">
            RAID Log (Risks, Assumptions, Issues, Dependencies)
          </div>

          <div className="flex-1 flex justify-center space-x-1.5 print-hide">
            {['ALL', 'Risk', 'Assumption', 'Issue', 'Dependency'].map((f) => (
              <button
                key={f}
                onClick={() => setRaidFilter(f)}
                className={`px-3 py-1 text-xs font-semibold rounded-full transition-all border ${
                  raidFilter === f
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="flex justify-end print-hide ml-auto">
            <button
              onClick={() => onOpenRaidModal(null)}
              className="text-blue-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add RAID Item</span>
            </button>
          </div>
        </div>

        {/* Column Headers & Rows wrapper */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[1040px] flex flex-col">
            {/* Column Headers with all vertical borders */}
            <div className="flex w-full bg-slate-950/80 text-slate-400 border-b border-slate-700/80 text-[11px] font-bold uppercase tracking-wider divide-x divide-slate-700/80">
              <div className="w-28 px-3.5 py-2.5 shrink-0 flex items-center">Type</div>
              <div className="flex-1 px-3.5 py-2.5 min-w-[180px] flex items-center">Description</div>
              <div className="flex-1 px-3.5 py-2.5 min-w-[180px] flex items-center">Treatment/Action</div>
              <div className="w-36 px-3.5 py-2.5 shrink-0 flex items-center">Timeline</div>
              <div className="w-48 px-3.5 py-2.5 shrink-0 flex items-center">Owner</div>
              <div className="w-56 px-3.5 py-2.5 shrink-0 flex items-center">Status &amp; Actions</div>
            </div>

            {/* RAID rows with all vertical and horizontal borders */}
            <div className="flex flex-col w-full min-h-[90px] divide-y divide-slate-700/80">
              {filteredRaid.length === 0 ? (
                <div className="p-8 text-center text-slate-500 italic text-xs">
                  No RAID items found for this filter.
                </div>
              ) : (
                filteredRaid.map((item) => {
                  const style = RAID_STYLES[item.type] || {
                    bg: 'bg-slate-800',
                    text: 'text-slate-300',
                    dot: 'bg-slate-400',
                    border: 'border-slate-700'
                  };
                  const commentCount = item.comments?.length || 0;

                  return (
                    <div
                      key={item.id}
                      className="flex w-full group hover:bg-slate-800/40 transition-colors text-xs divide-x divide-slate-700/80 items-stretch"
                    >
                      <div className="w-28 px-3.5 py-3 shrink-0 flex items-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase border ${style.bg} ${style.text} ${style.border}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${style.dot}`}></span>
                          {item.type}
                        </span>
                      </div>

                      <div className="flex-1 px-3.5 py-3 min-w-[180px] flex items-center">
                        <div
                          className="text-slate-200 line-clamp-3 leading-relaxed break-words"
                          title={item.description}
                        >
                          {item.description}
                        </div>
                      </div>

                      <div className="flex-1 px-3.5 py-3 min-w-[180px] flex items-center">
                        <div
                          className="text-slate-300 line-clamp-3 leading-relaxed break-words"
                          title={item.treatmentAction || ''}
                        >
                          {item.treatmentAction ? (
                            <span>{item.treatmentAction}</span>
                          ) : (
                            <span className="text-slate-500 italic text-[11px]">-</span>
                          )}
                        </div>
                      </div>

                      <div className="w-36 px-3.5 py-3 shrink-0 flex flex-col justify-center text-[11px]">
                        <div className="flex justify-between items-center mb-0.5 text-slate-400">
                          <span className="text-[9px] font-semibold">START:</span>
                          <span className="font-mono text-slate-200">{formatDateStr(item.startDate)}</span>
                        </div>
                        <div className="flex justify-between items-center text-slate-400">
                          <span className="text-[9px] font-semibold">END:</span>
                          <span className="font-mono text-slate-200">{formatDateStr(item.endDate)}</span>
                        </div>
                      </div>

                      <div className="w-48 px-3.5 py-3 shrink-0 text-slate-300 font-medium whitespace-nowrap truncate flex items-center" title={item.owner}>
                        {item.owner || '-'}
                      </div>

                      <div className="w-56 px-3.5 py-3 shrink-0 flex items-center justify-between gap-2">
                        <RaidStatusDropdown
                          status={item.status}
                          onChange={(newStatus) => onSaveRaidItem({ ...item, status: newStatus })}
                        />

                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity print-hide shrink-0">
                          <button
                            onClick={() => onOpenRaidComments(item)}
                            className="w-7 h-7 rounded text-slate-400 hover:bg-slate-700 hover:text-blue-400 flex items-center justify-center transition-colors relative"
                            title="Discuss Item"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {commentCount > 0 && (
                              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[8px] font-bold h-3.5 min-w-[14px] px-0.5 rounded-full flex items-center justify-center leading-none">
                                {commentCount}
                              </span>
                            )}
                          </button>
                          <button
                            onClick={() => onOpenRaidModal(item)}
                            className="w-7 h-7 rounded text-slate-400 hover:bg-slate-700 hover:text-white flex items-center justify-center transition-colors"
                            title="Edit RAID Item"
                          >
                            <PenSquare className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Delete RAID ${item.type} item?`)) {
                                onDeleteRaidItem(item.id, item.type);
                              }
                            }}
                            className="w-7 h-7 rounded text-slate-400 hover:bg-rose-950/60 hover:text-rose-400 flex items-center justify-center transition-colors"
                            title="Delete RAID Item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
