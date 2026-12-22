import {
  Project,
  Activity,
  RaidItem,
  Task,
  CommentItem,
  ActionLogEntry,
  DashboardDataResponse
} from '../types';
import { INITIAL_PROJECTS, INITIAL_LOGS } from '../data/initialData';

declare global {
  interface Window {
    google?: {
      script?: {
        run: {
          withSuccessHandler: (onSuccess: (data: any) => void) => {
            withFailureHandler: (onError: (err: any) => void) => any;
          };
          [key: string]: any;
        };
      };
    };
  }
}

const STORAGE_KEY_PROJECTS = 'sph_portfolio_projects_v2';
const STORAGE_KEY_LOGS = 'sph_portfolio_logs_v2';
const STORAGE_KEY_API_URL = 'sph_portfolio_gas_url_v1';

export const getCustomGasUrl = (): string => {
  try {
    return localStorage.getItem(STORAGE_KEY_API_URL) || '';
  } catch (e) {
    return '';
  }
};

export const setCustomGasUrl = (url: string): void => {
  try {
    if (!url) {
      localStorage.removeItem(STORAGE_KEY_API_URL);
    } else {
      localStorage.setItem(STORAGE_KEY_API_URL, url.trim());
    }
  } catch (e) {
    console.error('Error saving API URL', e);
  }
};

export const isGoogleAppsScript = (): boolean => {
  if (typeof window === 'undefined') return false;
  if (getCustomGasUrl().length > 0) return true;
  // Direct Apps Script environment
  if (!!window.google?.script?.run) return true;
  // Embedded inside Apps Script iframe
  if (window.parent && window.parent !== window) return true;
  return false;
};

// Local storage fallback helpers
const getStoredProjects = (): Project[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading from localStorage', e);
  }
  return INITIAL_PROJECTS;
};

const saveStoredProjects = (projects: Project[]) => {
  try {
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  } catch (e) {
    console.error('Error saving to localStorage', e);
  }
};

const getStoredLogs = (): ActionLogEntry[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_LOGS);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error reading logs from localStorage', e);
  }
  return INITIAL_LOGS;
};

const appendLocalLog = (actionType: ActionLogEntry['actionType'], targetName: string, details: string) => {
  const currentLogs = getStoredLogs();
  const newLog: ActionLogEntry = {
    timestamp: new Date().toISOString(),
    email: 'samuellim@sph.com.sg',
    actionType,
    targetName,
    details
  };
  const updatedLogs = [newLog, ...currentLogs];
  try {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(updatedLogs));
  } catch (e) {
    console.error('Error writing log', e);
  }
};

/**
 * Universal invoker for Google Apps Script methods:
 * Supports:
 * 1. Direct fetch() to Apps Script Web App URL (No iframes, works anywhere)
 * 2. Direct window.google.script.run (when running natively inside Apps Script)
 * 3. postMessage bridge (when running inside Apps Script Web App iframe)
 */
async function invokeGas<T>(action: string, args: any[] = []): Promise<T> {
  const customUrl = getCustomGasUrl();
  
  // Case 1: Custom Web App URL provided (Clean REST endpoint)
  if (customUrl) {
    let payload: any = { action };
    if (action === 'upsertProject') payload.project = args[0];
    else if (action === 'deleteProject') payload.projectId = args[0];
    else if (action === 'upsertActivity') payload.activity = args[0];
    else if (action === 'deleteActivity') payload.activityId = args[0];
    else if (action === 'upsertRaidItem') payload.raidItem = args[0];
    else if (action === 'deleteRaidItem') payload.raidId = args[0];
    else if (action === 'upsertTask') payload.task = args[0];
    else if (action === 'deleteTask') payload.taskId = args[0];
    else if (action === 'addComment') { payload.activityId = args[0]; payload.commentText = args[1]; }
    else if (action === 'addRaidComment') { payload.raidId = args[0]; payload.commentText = args[1]; }

    try {
      if (action === 'getDashboardData' || action === 'getLogs') {
        const resp = await fetch(`${customUrl}${customUrl.includes('?') ? '&' : '?'}action=${action}`);
        const json = await resp.json();
        if (json.success) return json.data as T;
        throw new Error(json.error || 'Failed to fetch data from Google Sheet');
      } else {
        const resp = await fetch(customUrl, {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        const json = await resp.json();
        if (json.success) return json.data as T;
        throw new Error(json.error || 'Failed to save data to Google Sheet');
      }
    } catch (err: any) {
      console.warn(`Direct fetch failed for ${action}:`, err);
      // Fall through to other handlers or local storage
    }
  }

  // Case 2: Direct google.script.run available (Natively hosted inside Google Apps Script Web App)
  if (typeof window !== 'undefined' && window.google?.script?.run) {
    return new Promise((resolve, reject) => {
      let isSettled = false;
      const timeoutId = setTimeout(() => {
        if (!isSettled) {
          isSettled = true;
          console.warn(`Timeout waiting for Apps Script action: ${action}`);
          reject(new Error(`Timeout waiting for Apps Script: ${action}`));
        }
      }, 8000);

      const runner = (window.google as any).script.run
        .withSuccessHandler((res: T) => {
          if (!isSettled) {
            isSettled = true;
            clearTimeout(timeoutId);
            resolve(res);
          }
        })
        .withFailureHandler((err: any) => {
          if (!isSettled) {
            isSettled = true;
            clearTimeout(timeoutId);
            console.error(`Apps Script error in ${action}:`, err);
            reject(err);
          }
        });

      if (typeof runner[action] === 'function') {
        runner[action](...args);
      } else {
        clearTimeout(timeoutId);
        reject(new Error(`Unknown Apps Script action: ${action}`));
      }
    });
  }

  // Case 3: Iframe bridge ONLY when explicitly instructed via postMessage parent
  if (
    typeof window !== 'undefined' &&
    window.parent &&
    window.parent !== window &&
    typeof window.location !== 'undefined' &&
    window.location.search.includes('sph_bridge=1')
  ) {
    return new Promise((resolve, reject) => {
      const requestId = 'req_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now();
      let isDone = false;

      const messageListener = (event: MessageEvent) => {
        if (!event.data || event.data.type !== 'SPH_GAS_RESPONSE') return;
        if (event.data.requestId !== requestId) return;

        window.removeEventListener('message', messageListener);
        isDone = true;

        if (event.data.success) {
          resolve(event.data.data as T);
        } else {
          reject(new Error(event.data.error || 'Google Apps Script operation failed'));
        }
      };

      window.addEventListener('message', messageListener);

      try {
        window.parent.postMessage(
          {
            type: 'SPH_GAS_REQUEST',
            requestId,
            action,
            args
          },
          '*'
        );
      } catch (err) {
        window.removeEventListener('message', messageListener);
        reject(err);
        return;
      }

      // Timeout after 6s and fall back gracefully
      setTimeout(() => {
        if (!isDone) {
          window.removeEventListener('message', messageListener);
          reject(new Error(`Timeout waiting for Apps Script: ${action}`));
        }
      }, 6000);
    });
  }

  return Promise.reject(new Error('NOT_GAS_ENV'));
}

export const apiService = {
  getDashboardData: async (): Promise<DashboardDataResponse> => {
    try {
      const data = await invokeGas<DashboardDataResponse>('getDashboardData');
      if (data && data.projects && data.projects.length > 0) {
        saveStoredProjects(data.projects);
        return data;
      }
      // If Apps Script returned empty or partial data, use stored or sample projects
      const stored = getStoredProjects();
      return {
        projects: stored && stored.length > 0 ? stored : INITIAL_PROJECTS,
        currentUser: data?.currentUser || 'samuellim@sph.com.sg'
      };
    } catch (err) {
      console.warn('Using local/cached portfolio data:', err);
      const projects = getStoredProjects();
      return {
        projects: projects && projects.length > 0 ? projects : INITIAL_PROJECTS,
        currentUser: 'samuellim@sph.com.sg'
      };
    }
  },

  upsertProject: async (project: Project): Promise<void> => {
    const dataToSave = { ...project };
    delete (dataToSave as any).activities;
    delete (dataToSave as any).raidItems;
    delete (dataToSave as any).tasks;

    try {
      await invokeGas('upsertProject', [dataToSave]);
    } catch (err) {
      const projects = getStoredProjects();
      const index = projects.findIndex((p) => p.id === project.id);
      if (index > -1) {
        projects[index] = { ...projects[index], ...project };
        appendLocalLog('UPDATE', project.name, 'Updated project details.');
      } else {
        projects.push(project);
        appendLocalLog('CREATE', project.name, 'Created new project.');
      }
      saveStoredProjects(projects);
    }
  },

  deleteProject: async (projectId: string, projectName: string): Promise<void> => {
    try {
      await invokeGas('deleteProject', [projectId]);
    } catch (err) {
      const projects = getStoredProjects().filter((p) => p.id !== projectId);
      saveStoredProjects(projects);
      appendLocalLog('DELETE', projectName, 'Deleted project and associated data.');
    }
  },

  upsertActivity: async (activity: Activity): Promise<void> => {
    const dataToSave = { ...activity };
    delete (dataToSave as any).comments;

    try {
      await invokeGas('upsertActivity', [dataToSave]);
    } catch (err) {
      const projects = getStoredProjects();
      const project = projects.find((p) => p.id === activity.projectId);
      if (project) {
        const actIndex = project.activities.findIndex((a) => a.id === activity.id);
        if (actIndex > -1) {
          project.activities[actIndex] = { ...project.activities[actIndex], ...activity };
          appendLocalLog('UPDATE', activity.name, 'Updated activity details.');
        } else {
          project.activities.push(activity);
          appendLocalLog('CREATE', activity.name, 'Added new activity to project.');
        }
        saveStoredProjects(projects);
      }
    }
  },

  deleteActivity: async (activityId: string, projectId: string, activityName: string): Promise<void> => {
    try {
      await invokeGas('deleteActivity', [activityId]);
    } catch (err) {
      const projects = getStoredProjects();
      const project = projects.find((p) => p.id === projectId);
      if (project) {
        project.activities = project.activities.filter((a) => a.id !== activityId);
        saveStoredProjects(projects);
        appendLocalLog('DELETE', activityName, 'Deleted activity.');
      }
    }
  },

  upsertRaidItem: async (item: RaidItem): Promise<void> => {
    const dataToSave = { ...item };
    delete (dataToSave as any).comments;

    try {
      await invokeGas('upsertRaidItem', [dataToSave]);
    } catch (err) {
      const projects = getStoredProjects();
      const project = projects.find((p) => p.id === item.projectId);
      if (project) {
        if (!project.raidItems) project.raidItems = [];
        const idx = project.raidItems.findIndex((r) => r.id === item.id);
        if (idx > -1) {
          project.raidItems[idx] = { ...project.raidItems[idx], ...item };
          appendLocalLog('UPDATE', `RAID Item (${item.type})`, `Updated status to ${item.status}.`);
        } else {
          project.raidItems.push(item);
          appendLocalLog('CREATE', `RAID Item (${item.type})`, 'Added new item to RAID log.');
        }
        saveStoredProjects(projects);
      }
    }
  },

  deleteRaidItem: async (raidId: string, projectId: string, itemType: string): Promise<void> => {
    try {
      await invokeGas('deleteRaidItem', [raidId]);
    } catch (err) {
      const projects = getStoredProjects();
      const project = projects.find((p) => p.id === projectId);
      if (project && project.raidItems) {
        project.raidItems = project.raidItems.filter((r) => r.id !== raidId);
        saveStoredProjects(projects);
        appendLocalLog('DELETE', `RAID Item (${itemType})`, 'Removed item from RAID log.');
      }
    }
  },

  upsertTask: async (task: Task): Promise<void> => {
    try {
      await invokeGas('upsertTask', [task]);
    } catch (err) {
      const projects = getStoredProjects();
      const project = projects.find((p) => p.id === task.projectId);
      if (project) {
        if (!project.tasks) project.tasks = [];
        const idx = project.tasks.findIndex((t) => t.id === task.id);
        if (idx > -1) {
          project.tasks[idx] = { ...project.tasks[idx], ...task };
          appendLocalLog('UPDATE', `Task: ${task.name}`, 'Updated action item.');
        } else {
          project.tasks.push(task);
          appendLocalLog('CREATE', `Task: ${task.name}`, 'Added new action item.');
        }
        saveStoredProjects(projects);
      }
    }
  },

  deleteTask: async (taskId: string, projectId: string, taskName: string): Promise<void> => {
    try {
      await invokeGas('deleteTask', [taskId]);
    } catch (err) {
      const projects = getStoredProjects();
      const project = projects.find((p) => p.id === projectId);
      if (project && project.tasks) {
        project.tasks = project.tasks.filter((t) => t.id !== taskId);
        saveStoredProjects(projects);
        appendLocalLog('DELETE', `Task: ${taskName}`, 'Removed action item.');
      }
    }
  },

  addComment: async (activityId: string, commentText: string, userEmail: string): Promise<CommentItem> => {
    try {
      const created = await invokeGas<CommentItem>('addComment', [activityId, commentText]);
      return created;
    } catch (err) {
      const newComment: CommentItem = {
        id: `c${Date.now()}`,
        activityId,
        timestamp: new Date().toISOString(),
        userEmail,
        commentText
      };
      const projects = getStoredProjects();
      for (const proj of projects) {
        const act = proj.activities.find((a) => a.id === activityId);
        if (act) {
          if (!act.comments) act.comments = [];
          act.comments.push(newComment);
          break;
        }
      }
      saveStoredProjects(projects);
      appendLocalLog('COMMENT', 'Activity', 'User added a discussion comment.');
      return newComment;
    }
  },

  addRaidComment: async (raidId: string, commentText: string, userEmail: string): Promise<CommentItem> => {
    try {
      const created = await invokeGas<CommentItem>('addRaidComment', [raidId, commentText]);
      return created;
    } catch (err) {
      const newComment: CommentItem = {
        id: `rc${Date.now()}`,
        raidId,
        timestamp: new Date().toISOString(),
        userEmail,
        commentText
      };
      const projects = getStoredProjects();
      for (const proj of projects) {
        if (proj.raidItems) {
          const raid = proj.raidItems.find((r) => r.id === raidId);
          if (raid) {
            if (!raid.comments) raid.comments = [];
            raid.comments.push(newComment);
            break;
          }
        }
      }
      saveStoredProjects(projects);
      appendLocalLog('COMMENT', 'RAID Item', 'User added a discussion comment to a RAID item.');
      return newComment;
    }
  },

  getLogs: async (): Promise<ActionLogEntry[]> => {
    try {
      const logs = await invokeGas<ActionLogEntry[]>('getLogs');
      return logs || [];
    } catch (err) {
      return getStoredLogs();
    }
  },

  resetToDefaultData: (): void => {
    saveStoredProjects(INITIAL_PROJECTS);
    try {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(INITIAL_LOGS));
    } catch (e) {
      console.error(e);
    }
  }
};
