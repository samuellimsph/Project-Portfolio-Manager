import React, { useState } from 'react';
import {
  X,
  FileDown,
  Printer,
  Mail,
  Copy,
  Check,
  Eye,
  SlidersHorizontal,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';
import { Project } from '../../types';
import { ExecutivePdfDocument } from '../report/ExecutivePdfDocument';
import {
  ReportConfig,
  generateExecutiveEmailBrief
} from '../../utils/executiveReportHelper';

interface ExecutiveReportModalProps {
  projects: Project[];
  activeProjectId: string | null;
  departmentFilter: string;
  currentUser: string;
  onClose: () => void;
}

export const ExecutiveReportModal: React.FC<ExecutiveReportModalProps> = ({
  projects,
  activeProjectId,
  departmentFilter,
  currentUser,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'pdf' | 'email'>('pdf');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [previewMode, setPreviewMode] = useState<'preview' | 'settings'>('preview');
  const [zoomLevel, setZoomLevel] = useState<number>(90);

  // Initial config
  const initialScopeProjects = (): string[] => {
    if (activeProjectId) return [activeProjectId];
    if (departmentFilter !== 'ALL') {
      const filtered = projects.filter((p) => p.department === departmentFilter);
      return filtered.length > 0 ? filtered.map((p) => p.id) : projects.map((p) => p.id);
    }
    return projects.map((p) => p.id);
  };

  const defaultTitle = (): string => {
    if (activeProjectId) {
      const proj = projects.find((p) => p.id === activeProjectId);
      return proj ? `Project Status Report: ${proj.name}` : 'Executive Project Status Report';
    }
    if (departmentFilter !== 'ALL') {
      return `SPH Media — ${departmentFilter} Portfolio Executive Status Report`;
    }
    return 'SPH Media — Executive Project Portfolio & Delivery Status Report';
  };

  const defaultSubtitle = (): string => {
    if (activeProjectId) {
      return 'Project Delivery Milestone, RAID Governance & Financial Health Review';
    }
    return 'Comprehensive Review of Strategic Technology & Media Delivery Initiatives';
  };

  const [config, setConfig] = useState<ReportConfig>({
    title: defaultTitle(),
    subtitle: defaultSubtitle(),
    preparedBy: `${currentUser === 'samuellim@sph.com.sg' ? 'Samuel Lim' : currentUser} (Project Manager)`,
    targetAudience: 'Executive Committee & Technology Steering Board',
    reportingPeriod: 'Q1 2026 (March 2026 Status)',
    executiveSummary:
      'All 5 strategic technology and publishing initiatives remain within approved schedule baselines. Infrastructure migration waves and FinOps cost optimizations are performing ahead of expectations. RAID logs remain actively managed with zero critical unmitigated escalations.',
    includeKpiSummary: true,
    includeGanttTimeline: true,
    includeProjectDetails: true,
    includeRaidLog: true,
    includeActionItems: true,
    selectedProjectIds: initialScopeProjects()
  });

  const selectedProjects = projects.filter((p) =>
    config.selectedProjectIds.includes(p.id)
  );

  const toggleProjectSelection = (id: string) => {
    setConfig((prev) => {
      const exists = prev.selectedProjectIds.includes(id);
      const nextIds = exists
        ? prev.selectedProjectIds.filter((pId) => pId !== id)
        : [...prev.selectedProjectIds, id];
      return {
        ...prev,
        selectedProjectIds: nextIds.length > 0 ? nextIds : [id] // Ensure at least 1
      };
    });
  };

  const handleSelectAllProjects = () => {
    setConfig((prev) => ({
      ...prev,
      selectedProjectIds: projects.map((p) => p.id)
    }));
  };

  const handleTriggerPrint = () => {
    const originalTitle = document.title;
    document.title = (config.title || 'SPH_Portfolio_Executive_Report').replace(
      /[^a-z0-9_-]/gi,
      '_'
    );

    // Call window.print() which triggers the dedicated @media print layout
    window.print();

    setTimeout(() => {
      document.title = originalTitle;
    }, 500);
  };

  const emailBriefText = generateExecutiveEmailBrief(selectedProjects, config);

  const handleCopyEmailBrief = () => {
    navigator.clipboard.writeText(emailBriefText);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleDownloadHtmlReport = () => {
    const reportElement = document.getElementById('sph-executive-report-document');
    if (!reportElement) return;

    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.title || 'SPH Media Executive Portfolio Report'}</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page { size: landscape; margin: 0.35in; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background-color: #ffffff; color: #0f172a; margin: 0; padding: 24px; }
  </style>
</head>
<body>
  ${reportElement.outerHTML}
</body>
</html>`;

    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(config.title || 'SPH_Portfolio_Executive_Report').replace(/[^a-z0-9]/gi, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 z-[90] flex items-center justify-center backdrop-blur-sm p-4 print-hide">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-rose-950/80 border border-rose-800/60 flex items-center justify-center">
              <FileDown className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <span>Executive Report &amp; PDF Export</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-blue-400 border border-slate-700">
                  {selectedProjects.length}{' '}
                  {selectedProjects.length === 1 ? 'Initiative' : 'Initiatives'} Selected
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Dynamic, executive-ready report generator for SteerCo reviews and leadership email briefs
              </p>
            </div>
          </div>

          {/* Quick Tab Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setActiveTab('pdf')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'pdf'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Executive PDF Report</span>
            </button>
            <button
              onClick={() => setActiveTab('email')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'email'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Briefing for Leadership</span>
            </button>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Content */}
        {activeTab === 'pdf' ? (
          <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
            {/* Left Sidebar: Controls & Options */}
            <div className="w-80 border-r border-slate-800 bg-slate-950/60 p-4 overflow-y-auto min-h-0 space-y-4 text-xs shrink-0">
              {/* Project Selection / Scope */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px]">
                    1. Initiatives in Scope
                  </span>
                  <button
                    onClick={handleSelectAllProjects}
                    className="text-[10px] text-blue-400 hover:underline"
                  >
                    Select All
                  </button>
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {projects.map((p) => {
                    const isSelected = config.selectedProjectIds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex items-start gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-blue-950/40 border-blue-600/60 text-white'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleProjectSelection(p.id)}
                          className="mt-0.5 rounded text-blue-600 focus:ring-0"
                        />
                        <div className="flex-1 truncate">
                          <div className="font-semibold truncate">{p.name}</div>
                          <div className="text-[10px] text-slate-500">
                            {p.department} &bull; {p.overallStatus}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Sections to Include */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px] block">
                  2. Report Sections
                </span>
                <div className="space-y-1 text-slate-300">
                  <label className="flex items-center gap-2 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={config.includeKpiSummary}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          includeKpiSummary: e.target.checked
                        }))
                      }
                      className="rounded text-blue-600"
                    />
                    <span>Executive Summary &amp; KPIs</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={config.includeGanttTimeline}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          includeGanttTimeline: e.target.checked
                        }))
                      }
                      className="rounded text-blue-600"
                    />
                    <span>Timeline Gantt Roadmap</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={config.includeProjectDetails}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          includeProjectDetails: e.target.checked
                        }))
                      }
                      className="rounded text-blue-600"
                    />
                    <span>Project Deep Dives &amp; Deliverables</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={config.includeRaidLog}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          includeRaidLog: e.target.checked
                        }))
                      }
                      className="rounded text-blue-600"
                    />
                    <span>RAID Governance Matrix</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={config.includeActionItems}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          includeActionItems: e.target.checked
                        }))
                      }
                      className="rounded text-blue-600"
                    />
                    <span>Action Items &amp; Next Steps</span>
                  </label>
                </div>
              </div>

              {/* Report Metadata Customization */}
              <div className="space-y-2 border-t border-slate-800 pt-3">
                <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px] block">
                  3. Executive Metadata
                </span>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Report Title</label>
                    <input
                      type="text"
                      value={config.title}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, title: e.target.value }))
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Reporting Period</label>
                    <input
                      type="text"
                      value={config.reportingPeriod}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, reportingPeriod: e.target.value }))
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Prepared By</label>
                    <input
                      type="text"
                      value={config.preparedBy}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, preparedBy: e.target.value }))
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">
                      Executive Commentary / Highlights
                    </label>
                    <textarea
                      rows={3}
                      value={config.executiveSummary}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          executiveSummary: e.target.value
                        }))
                      }
                      placeholder="Add key highlights or decisions for leadership..."
                      className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Pane: Live Document Preview */}
            <div className="flex-1 h-full min-h-0 min-w-0 overflow-y-auto overflow-x-auto bg-slate-950 p-6 flex flex-col items-center">
              <div className="w-full max-w-5xl flex items-center justify-between mb-3 text-xs text-slate-400 sticky top-0 bg-slate-950/95 py-2 backdrop-blur-md z-20 border-b border-slate-800/60">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  <span>Live Executive Document Preview (Landscape A4)</span>
                </span>
                
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] text-slate-500 hidden md:inline">
                    Scroll down to review full report
                  </span>
                  <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg px-2 py-1 text-xs text-slate-300 shadow-sm">
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(z - 10, 50))}
                      className="p-0.5 hover:text-white rounded hover:bg-slate-800 transition-colors"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 font-mono text-[11px] text-white font-bold">{zoomLevel}%</span>
                    <button
                      onClick={() => setZoomLevel((z) => Math.min(z + 10, 150))}
                      className="p-0.5 hover:text-white rounded hover:bg-slate-800 transition-colors"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setZoomLevel(90)}
                      className="ml-1.5 px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors border-l border-slate-700"
                      title="Reset Zoom"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>

              {/* The Live Document with zoom transform and bottom margin for full scrolling */}
              <div
                className="w-full max-w-5xl transition-transform duration-150 origin-top mb-20 shadow-2xl rounded-xl"
                style={{
                  transform: `scale(${zoomLevel / 100})`,
                  transformOrigin: 'top center'
                }}
              >
                <div className="bg-white rounded-xl overflow-hidden border border-slate-300">
                  <ExecutivePdfDocument
                    projects={selectedProjects}
                    config={config}
                    isPreview={true}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================== */
          /* EMAIL BRIEF TAB */
          /* ============================================================== */
          <div className="flex-1 flex flex-col p-6 overflow-y-auto min-h-0 bg-slate-950">
            <div className="max-w-4xl mx-auto w-full space-y-4">
              <div className="bg-blue-950/30 border border-blue-800/40 rounded-xl p-4 flex items-start gap-3">
                <Mail className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Executive Email Briefing (Ready for Outlook / Gmail)
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Designed specifically for sharing with the C-suite and leadership committee via email.
                    Copy the formatted summary below to send a concise, executive-level update without requiring
                    attachments.
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 relative shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Formatted Leadership Text
                  </span>
                  <button
                    onClick={handleCopyEmailBrief}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
                  >
                    {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedEmail ? 'Copied to Clipboard!' : 'Copy Email Brief'}</span>
                  </button>
                </div>

                <pre className="font-mono text-[11px] text-slate-200 bg-slate-950 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap leading-relaxed border border-slate-800 max-h-[55vh]">
                  {emailBriefText}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            {activeTab === 'pdf' ? (
              <span>
                Tip: In the print dialog, select <strong>Save as PDF</strong> and choose{' '}
                <strong>Landscape</strong> orientation for best presentation.
              </span>
            ) : (
              <span>
                Ready to paste directly into your email client for executive distribution.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'pdf' ? (
              <>
                <button
                  onClick={handleDownloadHtmlReport}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 transition-colors shadow-sm"
                  title="Download standalone HTML report file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download HTML Report</span>
                </button>
                <button
                  onClick={handleTriggerPrint}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition-colors shadow-md shadow-rose-900/30"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save as Executive PDF</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleCopyEmailBrief}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-md shadow-blue-900/30"
              >
                {copiedEmail ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedEmail ? 'Copied to Clipboard!' : 'Copy Email Brief'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
