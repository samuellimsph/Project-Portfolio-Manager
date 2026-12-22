import React from 'react';
import { Project, Activity, RaidItem, Task } from '../../types';
import { ALL_MONTHS } from '../../utils/constants';
import {
  ReportConfig,
  calculatePortfolioMetrics,
  parseFinancialValue
} from '../../utils/executiveReportHelper';

interface ExecutivePdfDocumentProps {
  projects: Project[];
  config: ReportConfig;
  isPreview?: boolean;
}

export const ExecutivePdfDocument: React.FC<ExecutivePdfDocumentProps> = ({
  projects,
  config,
  isPreview = false
}) => {
  const metrics = calculatePortfolioMetrics(projects);
  const currentDate = new Date().toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'On Track':
      case 'Completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'At Risk':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Overdue':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getRaidBadge = (type: string) => {
    switch (type) {
      case 'Risk':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'Issue':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Dependency':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Assumption':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  return (
    <div
      id="sph-executive-report-document"
      className={`bg-white text-slate-900 font-sans text-xs ${
        isPreview
          ? 'p-8 max-w-5xl mx-auto shadow-2xl rounded-xl border border-slate-200'
          : 'w-full p-4'
      }`}
      style={{
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact'
      }}
    >
      {/* ============================================================== */}
      {/* 1. DOCUMENT COVER & EXECUTIVE HEADER */}
      {/* ============================================================== */}
      <div className="border-b-2 border-slate-900 pb-5 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-xl shadow-sm">
              S
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-slate-950 flex items-center gap-1.5">
                <span>SPH</span>
                <span className="text-blue-600 font-bold">Media</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-300 ml-2">
                  CONFIDENTIAL
                </span>
              </div>
              <h1 className="text-base font-extrabold text-slate-800 mt-0.5">
                {config.title || 'Executive Project Portfolio & Delivery Status Report'}
              </h1>
              {config.subtitle && (
                <p className="text-xs text-slate-500 font-medium">{config.subtitle}</p>
              )}
            </div>
          </div>

          <div className="text-right text-[11px] text-slate-600 space-y-0.5">
            <div>
              <span className="font-semibold text-slate-800">Date Generated:</span> {currentDate}
            </div>
            <div>
              <span className="font-semibold text-slate-800">Reporting Period:</span>{' '}
              {config.reportingPeriod || 'Q1 2026'}
            </div>
            <div>
              <span className="font-semibold text-slate-800">Prepared By:</span>{' '}
              {config.preparedBy || 'Samuel Lim (Project Manager)'}
            </div>
            <div>
              <span className="font-semibold text-slate-800">Audience:</span>{' '}
              {config.targetAudience || 'Executive Management / SteerCo'}
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. EXECUTIVE SUMMARY & KPI CARDS */}
      {/* ============================================================== */}
      {config.includeKpiSummary && (
        <div className="mb-7 print-avoid-break">
          <h2 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
            1. Portfolio Health & Financial Overview
          </h2>

          <div className="grid grid-cols-4 gap-3.5 mb-4">
            {/* KPI 1 */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Initiatives Under Governance
              </div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {metrics.totalProjects}{' '}
                <span className="text-xs font-normal text-slate-500">Projects</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  {metrics.statusCounts['On Track']} On Track
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                  {metrics.statusCounts['In Progress']} In Progress
                </span>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Capital Budget vs Actual Spend
              </div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {metrics.totalSpendFormatted}{' '}
                <span className="text-xs font-normal text-slate-500">
                  / {metrics.totalBudgetFormatted}
                </span>
              </div>
              <div className="mt-1.5">
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full"
                    style={{
                      width: `${Math.min(parseFloat(metrics.spendUtilization), 100)}%`
                    }}
                  ></div>
                </div>
                <div className="text-[10px] text-slate-500 font-semibold mt-1">
                  {metrics.spendUtilization}% Capital Utilized
                </div>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Delivery Milestones & Epics
              </div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {metrics.completedActivities}{' '}
                <span className="text-xs font-normal text-slate-500">
                  / {metrics.totalActivities} Done
                </span>
              </div>
              <div className="mt-1.5">
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-1.5 rounded-full"
                    style={{
                      width: `${Math.min(parseFloat(metrics.activityCompletionRate), 100)}%`
                    }}
                  ></div>
                </div>
                <div className="text-[10px] text-slate-500 font-semibold mt-1">
                  {metrics.activityCompletionRate}% Delivery Completion Rate
                </div>
              </div>
            </div>

            {/* KPI 4 */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                RAID Log & Risk Exposure
              </div>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {metrics.openRaidItems}{' '}
                <span className="text-xs font-normal text-slate-500">Active Items</span>
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                  {metrics.highRisksCount} Managed Risks
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold">
                  0 Escalations
                </span>
              </div>
            </div>
          </div>

          {/* Executive Commentary Box */}
          {config.executiveSummary && (
            <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-3.5 mb-4">
              <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-1">
                Executive Commentary & Leadership Highlights
              </div>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {config.executiveSummary}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. HIGH-LEVEL GANTT ROADMAP */}
      {/* ============================================================== */}
      {config.includeGanttTimeline && (
        <div className="mb-7 print-avoid-break">
          <h2 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
            2. Executive Timeline Roadmap (2026 Deliverables)
          </h2>

          <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
            {/* Timeline Month Headers */}
            <div className="grid grid-cols-12 bg-slate-100 border-b border-slate-200 text-center py-1.5 text-[10px] font-bold text-slate-700">
              {ALL_MONTHS.map((m, i) => (
                <div key={i} className="border-r border-slate-200 last:border-r-0">
                  {m}
                </div>
              ))}
            </div>

            {/* Project Timeline Rows */}
            <div className="divide-y divide-slate-200">
              {projects.map((proj) => {
                // Find earliest and latest month among activities
                let minStart = 0;
                let maxEnd = 11;
                if (proj.activities && proj.activities.length > 0) {
                  minStart = Math.min(...proj.activities.map((a) => a.startMonth));
                  maxEnd = Math.max(
                    ...proj.activities.map((a) => Math.min(a.startMonth + a.duration, 12))
                  );
                }

                const leftPct = (minStart / 12) * 100;
                const widthPct = Math.max(((maxEnd - minStart) / 12) * 100, 8);

                return (
                  <div key={proj.id} className="p-2.5 bg-white">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900">{proj.name}</span>
                        <span className="text-[10px] text-slate-500">({proj.department})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(
                            proj.overallStatus
                          )}`}
                        >
                          {proj.overallStatus}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-600">
                          Budget: {proj.budget} | Spend: {proj.actualSpend}
                        </span>
                      </div>
                    </div>

                    {/* Timeline Bar */}
                    <div className="relative w-full h-5 bg-slate-100 rounded border border-slate-200 overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 bg-blue-500/80 border border-blue-600 rounded flex items-center px-2 text-[9px] font-bold text-white shadow-xs"
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`
                        }}
                      >
                        <span className="truncate">{proj.name}</span>
                      </div>

                      {/* Milestone Diamonds */}
                      {(proj.activities || [])
                        .filter((a) => a.isMilestone)
                        .map((m) => {
                          const mLeft = ((m.startMonth + m.duration) / 12) * 100;
                          return (
                            <div
                              key={m.id}
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 bg-amber-400 border border-slate-900 rotate-45 z-10"
                              style={{ left: `${Math.min(mLeft, 98)}%` }}
                              title={`Milestone: ${m.name}`}
                            ></div>
                          );
                        })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. STRATEGIC INITIATIVES DEEP DIVES */}
      {/* ============================================================== */}
      {config.includeProjectDetails && (
        <div className="mb-7">
          <h2 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
            3. Strategic Initiatives Deep-Dives
          </h2>

          <div className="space-y-4">
            {projects.map((proj, pIdx) => {
              const projBudget = parseFinancialValue(proj.budget);
              const projSpend = parseFinancialValue(proj.actualSpend);
              const projUtilization =
                projBudget > 0 ? ((projSpend / projBudget) * 100).toFixed(0) : '0';

              return (
                <div
                  key={proj.id}
                  className="border border-slate-200 rounded-lg p-3.5 bg-white print-avoid-break shadow-2xs"
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between border-b border-slate-200 pb-2 mb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-400">
                          #{pIdx + 1}
                        </span>
                        <h3 className="font-bold text-sm text-slate-950">{proj.name}</h3>
                        {proj.projectType === 'Key Project' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            KEY INITIATIVE
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Department: <span className="font-semibold text-slate-700">{proj.department}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(
                          proj.overallStatus
                        )}`}
                      >
                        {proj.overallStatus}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1 font-semibold">
                        Spend: {proj.actualSpend} / {proj.budget} ({projUtilization}%)
                      </div>
                    </div>
                  </div>

                  {/* Governance & Team Metadata */}
                  <div className="grid grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded border border-slate-200 mb-2.5 text-[10px]">
                    <div>
                      <span className="text-slate-500 font-semibold block">Executive Sponsor:</span>
                      <span className="font-bold text-slate-800">{proj.sponsor || 'Jeffrey Toh'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">Project Manager:</span>
                      <span className="font-bold text-slate-800">{proj.manager || 'Samuel Lim'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">Technical Lead:</span>
                      <span className="font-bold text-slate-800">{proj.techLead || 'Chong Ai Chung'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">Key Team Members:</span>
                      <span className="text-slate-700 truncate block">
                        {proj.teamMembers || 'Engineering Team'}
                      </span>
                    </div>
                  </div>

                  {/* Objective & Scope */}
                  <div className="grid grid-cols-2 gap-3 mb-3 text-[11px]">
                    <div>
                      <div className="font-bold text-slate-800 text-[10px] uppercase mb-0.5">
                        Business Objective &amp; Impact
                      </div>
                      <p className="text-slate-600 leading-relaxed">{proj.objective}</p>
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 text-[10px] uppercase mb-0.5">
                        Key In-Scope Deliverables
                      </div>
                      <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                        {proj.scope}
                      </p>
                    </div>
                  </div>

                  {/* Key Activities & Milestones Table */}
                  {proj.activities && proj.activities.length > 0 && (
                    <div>
                      <div className="font-bold text-slate-800 text-[10px] uppercase mb-1">
                        Delivery Milestones &amp; Scheduled Activities
                      </div>
                      <table className="w-full text-left border border-slate-200 rounded text-[10px]">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                            <th className="py-1 px-2">Activity / Deliverable</th>
                            <th className="py-1 px-2">Category</th>
                            <th className="py-1 px-2">Scheduled Period</th>
                            <th className="py-1 px-2">Milestone</th>
                            <th className="py-1 px-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {proj.activities.map((act) => {
                            const startM = ALL_MONTHS[act.startMonth] || 'Jan';
                            const endMonthIdx = Math.min(
                              Math.floor(act.startMonth + act.duration),
                              11
                            );
                            const endM = ALL_MONTHS[endMonthIdx] || 'Dec';

                            return (
                              <tr key={act.id} className="hover:bg-slate-50">
                                <td className="py-1 px-2 font-medium text-slate-900">
                                  {act.level === 2 && <span className="text-slate-400 mr-1.5">&bull;</span>}
                                  {act.name}
                                </td>
                                <td className="py-1 px-2 text-slate-600">{act.category}</td>
                                <td className="py-1 px-2 text-slate-600">
                                  {startM} {act.startYear} &rarr; {endM} {act.startYear}
                                </td>
                                <td className="py-1 px-2">
                                  {act.isMilestone ? (
                                    <span className="font-bold text-amber-700">★ Milestone</span>
                                  ) : (
                                    <span className="text-slate-400">—</span>
                                  )}
                                </td>
                                <td className="py-1 px-2">
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${getStatusBadge(
                                      act.status
                                    )}`}
                                  >
                                    {act.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. RAID GOVERNANCE MATRIX */}
      {/* ============================================================== */}
      {config.includeRaidLog && (
        <div className="mb-7 print-avoid-break">
          <h2 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
            4. RAID Governance &amp; Risk Treatment Log
          </h2>

          <table className="w-full text-left border border-slate-200 rounded text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <th className="py-1.5 px-2">Project</th>
                <th className="py-1.5 px-2">Type</th>
                <th className="py-1.5 px-2 w-1/3">Description</th>
                <th className="py-1.5 px-2 w-1/3">Treatment / Mitigation Action</th>
                <th className="py-1.5 px-2">Owner</th>
                <th className="py-1.5 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {projects.flatMap((p) =>
                (p.raidItems || []).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-1.5 px-2 font-bold text-slate-900">{p.name}</td>
                    <td className="py-1.5 px-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${getRaidBadge(
                          item.type
                        )}`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 text-slate-800">{item.description}</td>
                    <td className="py-1.5 px-2 text-slate-600">
                      {item.treatmentAction || 'Continuous monitoring & SLA tracking.'}
                    </td>
                    <td className="py-1.5 px-2 font-medium text-slate-700">{item.owner}</td>
                    <td className="py-1.5 px-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          item.status === 'Open'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. ACTION ITEMS & IMMEDIATE NEXT STEPS */}
      {/* ============================================================== */}
      {config.includeActionItems && (
        <div className="mb-7 print-avoid-break">
          <h2 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block"></span>
            5. Immediate Action Items &amp; Next Steps
          </h2>

          <table className="w-full text-left border border-slate-200 rounded text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <th className="py-1.5 px-2">Project</th>
                <th className="py-1.5 px-2">Action Item / Task</th>
                <th className="py-1.5 px-2 w-1/2">Details &amp; Decision Required</th>
                <th className="py-1.5 px-2">Target Date</th>
                <th className="py-1.5 px-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {projects.flatMap((p) =>
                (p.tasks || []).map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-1.5 px-2 font-bold text-slate-900">{p.name}</td>
                    <td className="py-1.5 px-2 font-semibold text-slate-800">{t.name}</td>
                    <td className="py-1.5 px-2 text-slate-600">{t.details || '—'}</td>
                    <td className="py-1.5 px-2 text-slate-600">
                      {t.date ? new Date(t.date).toLocaleDateString() : 'Immediate'}
                    </td>
                    <td className="py-1.5 px-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          t.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ============================================================== */}
      {/* 7. EXECUTIVE FOOTER & GOVERNANCE SIGN-OFF */}
      {/* ============================================================== */}
      <div className="border-t border-slate-300 pt-4 mt-8 flex items-center justify-between text-[10px] text-slate-500 print-avoid-break">
        <div>
          <span className="font-bold text-slate-700">SPH Media Executive Committee Review</span> • Confidential • Not for external distribution
        </div>
        <div>
          Prepared by <span className="font-semibold text-slate-700">{config.preparedBy || 'Samuel Lim'}</span> | Project Portfolio System
        </div>
      </div>
    </div>
  );
};
