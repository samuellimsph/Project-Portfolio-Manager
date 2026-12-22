import { Project, Activity, RaidItem, Task } from '../types';

export interface ReportConfig {
  title: string;
  subtitle: string;
  preparedBy: string;
  targetAudience: string;
  reportingPeriod: string;
  executiveSummary: string;
  includeKpiSummary: boolean;
  includeGanttTimeline: boolean;
  includeProjectDetails: boolean;
  includeRaidLog: boolean;
  includeActionItems: boolean;
  selectedProjectIds: string[];
}

export function parseFinancialValue(val: string): number {
  if (!val) return 0;
  const cleaned = val.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  if (isNaN(num)) return 0;
  if (val.toUpperCase().includes('M')) return num * 1000000;
  if (val.toUpperCase().includes('K')) return num * 1000;
  return num;
}

export function formatFinancialValue(num: number): string {
  if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(2)}M`;
  }
  if (num >= 1000) {
    return `$${(num / 1000).toFixed(0)}K`;
  }
  return `$${num.toLocaleString()}`;
}

export function calculatePortfolioMetrics(projects: Project[]) {
  let totalBudgetNum = 0;
  let totalSpendNum = 0;
  let statusCounts = {
    'On Track': 0,
    'In Progress': 0,
    'At Risk': 0,
    'Overdue': 0,
    'Completed': 0,
    'Not Started': 0
  };

  let totalActivities = 0;
  let completedActivities = 0;
  let inProgressActivities = 0;
  let milestoneCount = 0;

  let totalRaidItems = 0;
  let openRaidItems = 0;
  let highRisksCount = 0;

  let totalTasks = 0;
  let pendingTasks = 0;

  projects.forEach((p) => {
    totalBudgetNum += parseFinancialValue(p.budget);
    totalSpendNum += parseFinancialValue(p.actualSpend);

    const st = p.overallStatus || 'Not Started';
    if (statusCounts[st as keyof typeof statusCounts] !== undefined) {
      statusCounts[st as keyof typeof statusCounts]++;
    } else {
      statusCounts['Not Started']++;
    }

    (p.activities || []).forEach((a) => {
      totalActivities++;
      if (a.isMilestone) milestoneCount++;
      if (a.status === 'Completed') completedActivities++;
      else if ((a.status as string) === 'In Progress' || a.status === 'On Track') inProgressActivities++;
    });

    (p.raidItems || []).forEach((r) => {
      totalRaidItems++;
      if (r.status === 'Open') openRaidItems++;
      if (r.type === 'Risk' && r.status === 'Open') highRisksCount++;
    });

    (p.tasks || []).forEach((t) => {
      totalTasks++;
      if (t.status === 'Pending' || t.status === 'In Progress') pendingTasks++;
    });
  });

  const spendUtilization =
    totalBudgetNum > 0 ? (totalSpendNum / totalBudgetNum) * 100 : 0;

  const activityCompletionRate =
    totalActivities > 0 ? (completedActivities / totalActivities) * 100 : 0;

  return {
    totalProjects: projects.length,
    totalBudgetFormatted: formatFinancialValue(totalBudgetNum),
    totalSpendFormatted: formatFinancialValue(totalSpendNum),
    spendUtilization: spendUtilization.toFixed(1),
    statusCounts,
    totalActivities,
    completedActivities,
    inProgressActivities,
    activityCompletionRate: activityCompletionRate.toFixed(1),
    milestoneCount,
    totalRaidItems,
    openRaidItems,
    highRisksCount,
    totalTasks,
    pendingTasks
  };
}

/**
 * Generates clean, executive-ready Markdown text formatted for direct email distribution
 */
export function generateExecutiveEmailBrief(
  projects: Project[],
  config: ReportConfig
): string {
  const metrics = calculatePortfolioMetrics(projects);
  const dateStr = new Date().toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  let text = `================================================================================
SPH MEDIA — EXECUTIVE PROJECT PORTFOLIO STATUS BRIEFING
Date: ${dateStr} | Period: ${config.reportingPeriod}
Prepared By: ${config.preparedBy} | Target: ${config.targetAudience}
================================================================================\n\n`;

  text += `1. EXECUTIVE SUMMARY & KEY HIGHLIGHTS\n`;
  text += `--------------------------------------------------------------------------------\n`;
  text += `${config.executiveSummary || 'All strategic initiatives are currently progressing within approved baselines. Governance reviews continue on a bi-weekly cadence with no critical blockers.'}\n\n`;

  text += `2. PORTFOLIO HEALTH & FINANCIAL METRICS\n`;
  text += `--------------------------------------------------------------------------------\n`;
  text += `• Active Initiatives:       ${metrics.totalProjects} Strategic Projects\n`;
  text += `• Project Health Status:     ${metrics.statusCounts['On Track']} On Track | ${metrics.statusCounts['In Progress']} In Progress | ${metrics.statusCounts['At Risk']} At Risk | ${metrics.statusCounts['Completed']} Completed\n`;
  text += `• Capital Budget:            ${metrics.totalBudgetFormatted}\n`;
  text += `• Actual Spend to Date:      ${metrics.totalSpendFormatted} (${metrics.spendUtilization}% utilized)\n`;
  text += `• Delivery Milestones:       ${metrics.completedActivities}/${metrics.totalActivities} Deliverables Completed (${metrics.activityCompletionRate}% completion rate)\n`;
  text += `• RAID Governance:           ${metrics.openRaidItems} Active Items (${metrics.highRisksCount} Open Risks, 0 Critical Escalations)\n\n`;

  text += `3. STRATEGIC INITIATIVES BREAKDOWN\n`;
  text += `--------------------------------------------------------------------------------\n`;
  projects.forEach((p, idx) => {
    text += `[${idx + 1}] ${p.name} (${p.department})\n`;
    text += `    • Status:      ${p.overallStatus.toUpperCase()} | Budget: ${p.budget} (Spend: ${p.actualSpend})\n`;
    text += `    • Leadership:  Sponsor: ${p.sponsor || 'N/A'} | PM: ${p.manager || 'N/A'} | Tech Lead: ${p.techLead || 'N/A'}\n`;
    text += `    • Objective:   ${p.objective.substring(0, 160)}${p.objective.length > 160 ? '...' : ''}\n`;

    const nextMilestones = (p.activities || [])
      .filter((a) => a.isMilestone && a.status !== 'Completed')
      .slice(0, 2);
    if (nextMilestones.length > 0) {
      text += `    • Upcoming Milestones:\n`;
      nextMilestones.forEach((m) => {
        text += `      - ${m.name} [Status: ${m.status}]\n`;
      });
    }

    const openRisks = (p.raidItems || [])
      .filter((r) => r.status === 'Open')
      .slice(0, 2);
    if (openRisks.length > 0) {
      text += `    • Key Risk / Dependency:\n`;
      openRisks.forEach((r) => {
        text += `      - [${r.type}] ${r.description} (Owner: ${r.owner})\n`;
      });
    }
    text += `\n`;
  });

  text += `4. IMMEDIATE ACTION ITEMS & DECISIONS REQUIRED\n`;
  text += `--------------------------------------------------------------------------------\n`;
  let taskCount = 0;
  projects.forEach((p) => {
    (p.tasks || [])
      .filter((t) => t.status === 'Pending' || t.status === 'In Progress')
      .forEach((t) => {
        if (taskCount < 5) {
          text += `• [${p.name}] ${t.name}: ${t.details || 'Pending review'} (Target: ${t.date ? new Date(t.date).toLocaleDateString() : 'Immediate'})\n`;
          taskCount++;
        }
      });
  });
  if (taskCount === 0) {
    text += `• No urgent decisions or escalations required at this time.\n`;
  }

  text += `\n================================================================================\n`;
  text += `Confidential — SPH Media Executive Committee. Generated via SPH Portfolio Management System.\n`;

  return text;
}
