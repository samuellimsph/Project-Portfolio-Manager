import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { AdminLteFooter } from './components/AdminLteFooter';
import { DashboardView } from './components/DashboardView';
import { ProjectDetailView } from './components/ProjectDetailView';
import { ActivityModal } from './components/modals/ActivityModal';
import { TaskModal } from './components/modals/TaskModal';
import { RaidModal } from './components/modals/RaidModal';
import { ProjectDetailsModal } from './components/modals/ProjectDetailsModal';
import { FinancialsModal } from './components/modals/FinancialsModal';
import { ObjectiveScopeModal } from './components/modals/ObjectiveScopeModal';
import { CommentsModal } from './components/modals/CommentsModal';
import { ActionLogsModal } from './components/modals/ActionLogsModal';
import { AppsScriptModal } from './components/modals/AppsScriptModal';
import { ExecutiveReportModal } from './components/modals/ExecutiveReportModal';
import { ExecutivePdfDocument } from './components/report/ExecutivePdfDocument';
import { apiService } from './services/apiService';
import {
  Project,
  Activity,
  RaidItem,
  Task,
  ActionLogEntry,
  ProjectStatus
} from './types';
import { DEPARTMENTS } from './utils/constants';
import { INITIAL_PROJECTS } from './data/initialData';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentUser, setCurrentUser] = useState<string>('samuellim@sph.com.sg');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');

  const [displayStart, setDisplayStart] = useState<number>(0); // Jan
  const [displayEnd, setDisplayEnd] = useState<number>(11); // Dec
  const [displayYear, setDisplayYear] = useState<number>(2026);

  // Modal states
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isRaidModalOpen, setIsRaidModalOpen] = useState(false);
  const [editingRaidItem, setEditingRaidItem] = useState<RaidItem | null>(null);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isFinancialsModalOpen, setIsFinancialsModalOpen] = useState(false);
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);

  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [logs, setLogs] = useState<ActionLogEntry[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  const [isAppsScriptModalOpen, setIsAppsScriptModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [dashboardViewTab, setDashboardViewTab] = useState<'gantt' | 'table' | 'raid'>('gantt');

  // Discussion Comments Modal State
  const [commentTarget, setCommentTarget] = useState<{
    type: 'activity' | 'raid';
    item: Activity | RaidItem;
  } | null>(null);

  // Load Dashboard Data on Mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.getDashboardData();
      if (data && data.projects && data.projects.length > 0) {
        setProjects(data.projects);
      } else {
        setProjects(INITIAL_PROJECTS);
      }
      if (data && data.currentUser) {
        setCurrentUser(data.currentUser);
      }
    } catch (err: any) {
      console.error('Failed to load portfolio data', err);
      setProjects(INITIAL_PROJECTS);
      setError('Could not connect to Google Sheets backend. Using local storage fallback.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = () => {
    setIsReportModalOpen(true);
  };

  const handleFetchLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const logsData = await apiService.getLogs();
      setLogs(logsData);
    } catch (e) {
      console.error('Failed to fetch logs', e);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  // Project CRUD
  const handleAddProject = async () => {
    const newProject: Project = {
      id: `p${Date.now()}`,
      name: 'New Strategic Initiative',
      department: departmentFilter !== 'ALL' ? departmentFilter : 'Infra & Ops',
      projectType: 'Key Project',
      sponsor: '',
      manager: 'Samuel Lim',
      techLead: '',
      teamMembers: '',
      objective: '',
      scope: '',
      budget: '$0',
      actualSpend: '$0',
      overallStatus: 'Not Started',
      activities: [],
      raidItems: [],
      tasks: []
    };

    const updated = [newProject, ...projects];
    setProjects(updated);
    setActiveProjectId(newProject.id);
    await apiService.upsertProject(newProject);
  };

  const handleDeleteProject = async (projectId: string, name: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (activeProjectId === projectId) setActiveProjectId(null);
    await apiService.deleteProject(projectId, name);
  };

  const handleUpdateProjectField = async (field: keyof Project, value: any, targetId?: string) => {
    const id = targetId || activeProjectId;
    if (!id) return;

    let updatedProject: Project | null = null;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          updatedProject = { ...p, [field]: value };
          return updatedProject;
        }
        return p;
      })
    );

    if (updatedProject) {
      await apiService.upsertProject(updatedProject);
    }
  };

  const handleSaveProjectDetails = async (details: Partial<Project>) => {
    if (!activeProjectId) return;

    let updatedProject: Project | null = null;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          updatedProject = { ...p, ...details };
          return updatedProject;
        }
        return p;
      })
    );

    if (updatedProject) {
      await apiService.upsertProject(updatedProject);
    }

    setIsDetailsModalOpen(false);
    setIsFinancialsModalOpen(false);
    setIsScopeModalOpen(false);
  };

  // Activity CRUD
  const handleSaveActivity = async (activity: Activity) => {
    if (!activeProjectId) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          const actIndex = p.activities.findIndex((a) => a.id === activity.id);
          if (actIndex > -1) {
            const newActs = [...p.activities];
            newActs[actIndex] = activity;
            return { ...p, activities: newActs };
          } else {
            return { ...p, activities: [...p.activities, activity] };
          }
        }
        return p;
      })
    );

    await apiService.upsertActivity(activity);
    setIsActivityModalOpen(false);
  };

  const handleDeleteActivity = async (activityId: string, name: string) => {
    if (!activeProjectId) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          return {
            ...p,
            activities: p.activities.filter((a) => a.id !== activityId)
          };
        }
        return p;
      })
    );

    await apiService.deleteActivity(activityId, activeProjectId, name);
  };

  // Task CRUD
  const handleSaveTask = async (task: Task) => {
    if (!activeProjectId) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          const tasks = p.tasks || [];
          const idx = tasks.findIndex((t) => t.id === task.id);
          if (idx > -1) {
            const newTasks = [...tasks];
            newTasks[idx] = task;
            return { ...p, tasks: newTasks };
          } else {
            return { ...p, tasks: [...tasks, task] };
          }
        }
        return p;
      })
    );

    await apiService.upsertTask(task);
    setIsTaskModalOpen(false);
  };

  const handleDeleteTask = async (taskId: string, name: string) => {
    if (!activeProjectId) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          return {
            ...p,
            tasks: (p.tasks || []).filter((t) => t.id !== taskId)
          };
        }
        return p;
      })
    );

    await apiService.deleteTask(taskId, activeProjectId, name);
  };

  // RAID Log CRUD
  const handleSaveRaidItem = async (item: RaidItem) => {
    if (!activeProjectId) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          const items = p.raidItems || [];
          const idx = items.findIndex((r) => r.id === item.id);
          if (idx > -1) {
            const newItems = [...items];
            newItems[idx] = item;
            return { ...p, raidItems: newItems };
          } else {
            return { ...p, raidItems: [...items, item] };
          }
        }
        return p;
      })
    );

    await apiService.upsertRaidItem(item);
    setIsRaidModalOpen(false);
  };

  const handleDeleteRaidItem = async (raidId: string, type: string) => {
    if (!activeProjectId) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === activeProjectId) {
          return {
            ...p,
            raidItems: (p.raidItems || []).filter((r) => r.id !== raidId)
          };
        }
        return p;
      })
    );

    await apiService.deleteRaidItem(raidId, activeProjectId, type);
  };

  // Comments CRUD
  const handleAddCommentToTarget = async (text: string) => {
    if (!commentTarget || !activeProjectId) return;

    if (commentTarget.type === 'activity') {
      const activity = commentTarget.item as Activity;
      const createdComment = await apiService.addComment(
        activity.id,
        text,
        currentUser || 'samuellim@sph.com.sg'
      );

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id === activeProjectId) {
            return {
              ...p,
              activities: p.activities.map((a) =>
                a.id === activity.id
                  ? { ...a, comments: [...(a.comments || []), createdComment] }
                  : a
              )
            };
          }
          return p;
        })
      );

      setCommentTarget((prev) =>
        prev
          ? {
              ...prev,
              item: {
                ...prev.item,
                comments: [...(prev.item.comments || []), createdComment]
              }
            }
          : null
      );
    } else {
      const raidItem = commentTarget.item as RaidItem;
      const createdComment = await apiService.addRaidComment(
        raidItem.id,
        text,
        currentUser || 'samuellim@sph.com.sg'
      );

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id === activeProjectId) {
            return {
              ...p,
              raidItems: (p.raidItems || []).map((r) =>
                r.id === raidItem.id
                  ? { ...r, comments: [...(r.comments || []), createdComment] }
                  : r
              )
            };
          }
          return p;
        })
      );

      setCommentTarget((prev) =>
        prev
          ? {
              ...prev,
              item: {
                ...prev.item,
                comments: [...(prev.item.comments || []), createdComment]
              }
            }
          : null
      );
    }
  };

  const activeProject = projects.find((p) => p.id === activeProjectId);

  return (
    <>
      <div className="print-hide min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-blue-600/30 selection:text-white">
        {/* Top Navbar */}
        <Navbar
          departments={DEPARTMENTS}
          selectedDepartment={departmentFilter}
          onSelectDepartment={setDepartmentFilter}
          isProjectDetail={!!activeProjectId}
          activeProjectName={activeProject?.name}
          currentUser={currentUser}
          onExportPDF={handleExportPDF}
          onOpenLogs={() => {
            handleFetchLogs();
            setIsLogsModalOpen(true);
          }}
          onOpenAppsScript={() => setIsAppsScriptModalOpen(true)}
          projects={projects}
          onSelectProject={setActiveProjectId}
        />

        {/* Content Header (`app-content-header`) */}
        <div className="w-full max-w-[98%] 2xl:max-w-[1720px] mx-auto px-4 lg:px-8 pt-5 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div>
              <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                <span>
                  {activeProjectId && activeProject
                    ? activeProject.name
                    : 'Portfolio Executive Dashboard'}
                </span>
                {activeProject?.projectType === 'Key Project' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-600/50">
                    KEY INITIATIVE
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeProjectId && activeProject
                  ? `Department: ${activeProject.department} • PM: ${activeProject.manager || 'Samuel Lim'}`
                  : 'Strategic Technology & Publishing Initiatives • SPH Media Executive Review'}
              </p>
            </div>

            {/* Quick Jump / Actions */}
            {activeProjectId && (
              <button
                onClick={() => setActiveProjectId(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
              >
                &larr; Back to Dashboard
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-[98%] 2xl:max-w-[1720px] mx-auto px-4 lg:px-8 py-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-500 border-t-transparent mb-4"></div>
                <p className="text-slate-400 font-medium text-sm">
                  Connecting to Google Sheets / AppScript backend...
                </p>
              </div>
            ) : error && projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                <p className="text-rose-400 font-medium text-base mb-2">{error}</p>
                <button
                  onClick={loadData}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700"
                >
                  Retry Connection
                </button>
              </div>
            ) : !activeProjectId || !activeProject ? (
              <DashboardView
                projects={projects}
                departmentFilter={departmentFilter}
                displayStart={displayStart}
                displayEnd={displayEnd}
                displayYear={displayYear}
                onChangeDisplayStart={setDisplayStart}
                onChangeDisplayEnd={setDisplayEnd}
                onChangeDisplayYear={setDisplayYear}
                onSelectProject={setActiveProjectId}
                onUpdateProjectStatus={(id, status) =>
                  handleUpdateProjectField('overallStatus', status, id)
                }
                onDeleteProject={handleDeleteProject}
                onAddProject={handleAddProject}
                onOpenFinancialsModal={() => {
                  if (!activeProjectId && projects.length > 0) {
                    setActiveProjectId(projects[0].id);
                  }
                  setIsFinancialsModalOpen(true);
                }}
                onOpenReportModal={handleExportPDF}
                activeViewTab={dashboardViewTab}
                onSelectViewTab={setDashboardViewTab}
              />
            ) : (
              <ProjectDetailView
                project={activeProject}
                displayYear={displayYear}
                displayStart={displayStart}
                displayEnd={displayEnd}
                onBack={() => setActiveProjectId(null)}
                onUpdateProjectField={handleUpdateProjectField}
                onOpenDetailsModal={() => setIsDetailsModalOpen(true)}
                onOpenFinancialsModal={() => setIsFinancialsModalOpen(true)}
                onOpenScopeModal={() => setIsScopeModalOpen(true)}
                onOpenActivityModal={(act) => {
                  setEditingActivity(act);
                  setIsActivityModalOpen(true);
                }}
                onDeleteActivity={handleDeleteActivity}
                onOpenTaskModal={(t) => {
                  setEditingTask(t);
                  setIsTaskModalOpen(true);
                }}
                onSaveTask={handleSaveTask}
                onDeleteTask={handleDeleteTask}
                onOpenRaidModal={(r) => {
                  setEditingRaidItem(r);
                  setIsRaidModalOpen(true);
                }}
                onSaveRaidItem={handleSaveRaidItem}
                onDeleteRaidItem={handleDeleteRaidItem}
                onOpenActivityComments={(act) =>
                  setCommentTarget({ type: 'activity', item: act })
                }
                onOpenRaidComments={(r) =>
                  setCommentTarget({ type: 'raid', item: r })
                }
              />
            )}
          </main>

          {/* AdminLTE v4 Footer */}
          <AdminLteFooter />

      {/* Modals */}
      {isActivityModalOpen && activeProjectId && (
        <ActivityModal
          activity={editingActivity}
          projectId={activeProjectId}
          activities={activeProject?.activities || []}
          displayYear={displayYear}
          displayStart={displayStart}
          onSave={handleSaveActivity}
          onClose={() => {
            setIsActivityModalOpen(false);
            setEditingActivity(null);
          }}
        />
      )}

      {isTaskModalOpen && activeProjectId && (
        <TaskModal
          task={editingTask}
          projectId={activeProjectId}
          onSave={handleSaveTask}
          onClose={() => {
            setIsTaskModalOpen(false);
            setEditingTask(null);
          }}
        />
      )}

      {isRaidModalOpen && activeProjectId && (
        <RaidModal
          item={editingRaidItem}
          projectId={activeProjectId}
          onSave={handleSaveRaidItem}
          onClose={() => {
            setIsRaidModalOpen(false);
            setEditingRaidItem(null);
          }}
        />
      )}

      {isDetailsModalOpen && activeProject && (
        <ProjectDetailsModal
          project={activeProject}
          onSave={handleSaveProjectDetails}
          onClose={() => setIsDetailsModalOpen(false)}
        />
      )}

      {isFinancialsModalOpen && activeProject && (
        <FinancialsModal
          project={activeProject}
          onSave={handleSaveProjectDetails}
          onClose={() => setIsFinancialsModalOpen(false)}
        />
      )}

      {isScopeModalOpen && activeProject && (
        <ObjectiveScopeModal
          project={activeProject}
          onSave={handleSaveProjectDetails}
          onClose={() => setIsScopeModalOpen(false)}
        />
      )}

      {commentTarget && (
        <CommentsModal
          title={
            commentTarget.type === 'activity'
              ? 'Activity Discussion'
              : 'RAID Item Discussion'
          }
          subtitle={
            commentTarget.type === 'activity'
              ? (commentTarget.item as Activity).name
              : (commentTarget.item as RaidItem).description
          }
          comments={commentTarget.item.comments || []}
          currentUser={currentUser}
          onAddComment={handleAddCommentToTarget}
          onClose={() => setCommentTarget(null)}
        />
      )}

      {isLogsModalOpen && (
        <ActionLogsModal
          logs={logs}
          isLoading={isLoadingLogs}
          onRefresh={handleFetchLogs}
          onClose={() => setIsLogsModalOpen(false)}
        />
      )}

      {isAppsScriptModalOpen && (
        <AppsScriptModal
          onClose={() => setIsAppsScriptModalOpen(false)}
          onSyncReload={() => {
            loadData();
          }}
        />
      )}

      {isReportModalOpen && (
        <ExecutiveReportModal
          projects={projects}
          activeProjectId={activeProjectId}
          departmentFilter={departmentFilter}
          currentUser={currentUser}
          onClose={() => setIsReportModalOpen(false)}
        />
      )}
    </div>

    {/* Dedicated Executive Printable Report Container (Only visible during print) */}
    <div className="print-only">
      <ExecutivePdfDocument
        projects={
          activeProjectId
            ? projects.filter((p) => p.id === activeProjectId)
            : departmentFilter !== 'ALL'
            ? projects.filter((p) => p.department === departmentFilter)
            : projects
        }
        config={{
          title: activeProjectId
            ? `Project Status Report: ${activeProject?.name || 'Initiative'}`
            : departmentFilter !== 'ALL'
            ? `SPH Media — ${departmentFilter} Portfolio Executive Status Report`
            : 'SPH Media — Executive Project Portfolio & Delivery Status Report',
          subtitle: 'Executive Review & Delivery Governance Report',
          preparedBy: `${currentUser === 'samuellim@sph.com.sg' ? 'Samuel Lim' : currentUser} (Project Manager)`,
          targetAudience: 'Executive Committee & Technology Steering Board',
          reportingPeriod: 'Q1 2026 (March 2026 Status)',
          executiveSummary:
            'All strategic initiatives remain on schedule. Governance reviews continue on a regular cadence with no critical blockers.',
          includeKpiSummary: true,
          includeGanttTimeline: true,
          includeProjectDetails: true,
          includeRaidLog: true,
          includeActionItems: true,
          selectedProjectIds: projects.map((p) => p.id)
        }}
        isPreview={false}
      />
    </div>
  </>
);
}
