export type ProjectStatus = 'Not Started' | 'On Track' | 'At Risk' | 'Overdue' | 'Completed';
export type ProjectType = 'Key Project' | 'BAU Project' | '';
export type ActivityCategory = 'Initiation' | 'Planning' | 'Execution' | 'Monitoring/Testing' | 'Closing';
export type RaidType = 'Risk' | 'Assumption' | 'Issue' | 'Dependency';
export type RaidStatus = 'Open' | 'Mitigated' | 'Closed';
export type TaskStatus = 'Pending' | 'In Progress' | 'Blocked' | 'Completed';
export type TimeView = 'WEEK' | 'MONTH';

export interface CommentItem {
  id: string;
  activityId?: string;
  raidId?: string;
  timestamp: string;
  userEmail: string;
  commentText: string;
}

export interface Activity {
  id: string;
  projectId: string;
  name: string;
  startYear: number;
  startMonth: number; // 0-based month float (0 = Jan 1, 0.5 = mid Jan)
  duration: number; // in months
  status: ProjectStatus;
  isMilestone: boolean;
  category: ActivityCategory;
  level: number; // 1 = Epic, 2 = Story, 3 = Task (backwards compatible with 0 = Epic)
  parentActivityId?: string; // tagged Epic (for Stories) or tagged Story (for Tasks)
  comments?: CommentItem[];
}

export interface RaidItem {
  id: string;
  projectId: string;
  type: RaidType;
  description: string;
  treatmentAction?: string;
  owner: string;
  status: RaidStatus;
  startDate?: string;
  endDate?: string;
  comments?: CommentItem[];
}

export interface Task {
  id: string;
  projectId: string;
  date: string;
  name: string;
  details: string;
  status: TaskStatus;
}

export interface Project {
  id: string;
  name: string;
  sponsor: string;
  manager: string;
  techLead: string;
  teamMembers: string;
  objective: string;
  scope: string;
  budget: string;
  actualSpend: string;
  overallStatus: ProjectStatus;
  department: string;
  projectType: ProjectType;
  activities: Activity[];
  raidItems: RaidItem[];
  tasks: Task[];
}

export interface ActionLogEntry {
  timestamp: string;
  email: string;
  actionType: 'CREATE' | 'UPDATE' | 'DELETE' | 'COMMENT';
  targetName: string;
  details: string;
}

export interface DashboardDataResponse {
  projects: Project[];
  currentUser?: string;
}
