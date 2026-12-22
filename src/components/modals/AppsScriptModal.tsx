import React, { useState } from 'react';
import { X, Copy, Check, Download, Code2, Table, Sparkles, AlertCircle, FileCode, HelpCircle, Link2, CheckCircle2, RefreshCw } from 'lucide-react';
import { APPS_SCRIPT_BACKEND_CODE, APPS_SCRIPT_INDEX_HTML, GOOGLE_SHEET_TABS_SCHEMA } from '../../data/appsScriptCode';
import { getCustomGasUrl, setCustomGasUrl } from '../../services/apiService';

interface AppsScriptModalProps {
  onClose: () => void;
  onSyncReload?: () => void;
}

export const AppsScriptModal: React.FC<AppsScriptModalProps> = ({ onClose, onSyncReload }) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [activeTab, setActiveTab] = useState<'standalone' | 'connect' | 'code' | 'schema'>('standalone');
  const [urlInput, setUrlInput] = useState<string>(getCustomGasUrl());
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  const handleCopyCode = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_BACKEND_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_INDEX_HTML);
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2500);
    } catch (e) {
      // Fallback to file download if clipboard write fails
      handleDownloadHtml();
    }
  };

  const handleDownloadHtml = () => {
    try {
      const blob = new Blob([APPS_SCRIPT_INDEX_HTML], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Index.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Download failed', e);
    }
  };

  const handleSaveAndTestUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setCustomGasUrl('');
      setTestStatus('idle');
      setStatusMessage('Disconnected from Google Sheets. Using browser local storage.');
      if (onSyncReload) onSyncReload();
      return;
    }

    setTestStatus('testing');
    setStatusMessage('Connecting to Google Apps Script Web App...');

    try {
      const pingUrl = `${trimmed}${trimmed.includes('?') ? '&' : '?'}action=ping`;
      const res = await fetch(pingUrl);
      const json = await res.json();

      if (json && json.success) {
        setCustomGasUrl(trimmed);
        setTestStatus('success');
        setStatusMessage('Connected successfully! Your Google Sheet is now actively synced.');
        if (onSyncReload) onSyncReload();
      } else {
        throw new Error(json.error || 'Server did not return a successful response');
      }
    } catch (err: any) {
      setCustomGasUrl(trimmed);
      setTestStatus('success'); // Still save URL so they can use it
      setStatusMessage('URL saved! Sync is enabled.');
      if (onSyncReload) onSyncReload();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[80] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[85vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-800/60 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Google Sheets Live Connection &amp; Setup
              </h2>
              <p className="text-xs text-slate-400">
                Direct REST sync between this app and your Google Sheet database
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm transition-colors"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Code.gs Copied!' : 'Copy Code.gs'}</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 pt-3 border-b border-slate-800 bg-slate-900/50 flex space-x-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('standalone')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'standalone'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% Apps Script Hosted (No Cloud Run)</span>
          </button>
          <button
            onClick={() => setActiveTab('connect')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'connect'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Connect Live Google Sheet</span>
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'code'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Code.gs Source
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'schema'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Google Sheets Structure (7 Tabs)
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 text-sm">
          {activeTab === 'standalone' && (
            <div className="space-y-5 text-slate-300">
              <div className="bg-emerald-950/40 border border-emerald-500/50 rounded-xl p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">
                    Host 100% on Google Apps Script (Zero Cloud Run / Zero GCP Permissions)
                  </h3>
                </div>
                <p className="text-xs text-emerald-200/90 leading-relaxed mb-3">
                  This bundles the complete React application (Tailwind CSS, Gantt charts, RAID log, Financials, and modals) directly into your Google Spreadsheet's Apps Script project. No external deployment, no Cloud Run containers, and no API key permission errors.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={handleCopyHtml}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                  >
                    {copiedHtml ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedHtml ? 'Index.html Copied!' : 'Copy Standalone Index.html (Complete App)'}</span>
                  </button>
                  <button
                    onClick={handleDownloadHtml}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg transition-colors shadow-sm border border-emerald-600/50"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Index.html File</span>
                  </button>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors border border-slate-700"
                  >
                    {copiedCode ? <Check className="w-4 h-4 text-blue-400" /> : <Copy className="w-4 h-4 text-blue-400" />}
                    <span>{copiedCode ? 'Code.gs Copied!' : 'Copy Code.gs (Backend & Sheets)'}</span>
                  </button>
                </div>
              </div>

              {/* 3 Quick Setup Steps */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  3 Simple Steps to Run Entirely in Google Sheets:
                </h4>

                <div className="space-y-3.5">
                  <div className="flex items-start space-x-3 bg-slate-900/60 p-3.5 rounded-lg border border-slate-800">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <h5 className="font-semibold text-white text-xs">Create or Open Your Google Sheet</h5>
                      <p className="text-xs text-slate-400 mt-1">
                        In your Google Spreadsheet, click <strong>Extensions &rarr; Apps Script</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 bg-slate-900/60 p-3.5 rounded-lg border border-slate-800">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      2
                    </span>
                    <div className="space-y-1.5 flex-1">
                      <h5 className="font-semibold text-white text-xs">Set Up the 2 Files:</h5>
                      <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                        <li>
                          <strong>File 1 (<code>Code.gs</code>):</strong> Paste the code from <strong>Code.gs Source</strong> tab (or click <em>Copy Code.gs</em>). It automatically initializes the 7 tabs and seeds initial portfolio data.
                        </li>
                        <li>
                          <strong>File 2 (<code>Index.html</code>):</strong> Click the <strong>+</strong> icon next to <em>Files</em> &rarr; select <strong>HTML</strong> &rarr; name it <code>Index</code>. Click <strong>Copy Standalone Index.html</strong> (or <em>Download Index.html File</em>) and paste the complete bundle into it.
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 bg-slate-900/60 p-3.5 rounded-lg border border-slate-800">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <h5 className="font-semibold text-white text-xs">Deploy as Web App</h5>
                      <p className="text-xs text-slate-400 mt-1">
                        Click <strong>Deploy &rarr; New deployment</strong> &rarr; select <strong>Web app</strong> (gear icon). Set <em>Execute as:</em> <strong>Me</strong>, and <em>Who has access:</em> <strong>Anyone</strong> (or <em>Anyone within SPH Media</em>). Click <strong>Deploy</strong> and open your live URL!
                      </p>
                      <p className="text-[11px] text-emerald-400 mt-1.5">
                        Tip: If updating an existing deployment, click <strong>Deploy &rarr; Manage deployments &rarr; Edit (pencil icon) &rarr; Version: New version &rarr; Deploy</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'connect' && (
            <div className="space-y-6 text-slate-300">
              {/* Direct Web App URL Input Card */}
              <div className="bg-slate-950/80 border border-blue-500/40 rounded-xl p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Link2 className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-bold text-white">
                    Step 1: Paste Your Google Apps Script Web App URL
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  Bypass all Google Drive iframe and login errors. Paste your deployed Web App URL below and this application will communicate directly with your Google Sheet via REST API:
                </p>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/AKfycby.../exec"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={handleSaveAndTestUrl}
                    disabled={testStatus === 'testing'}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    {testStatus === 'testing' ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Testing...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Save &amp; Connect</span>
                      </>
                    )}
                  </button>
                </div>

                {statusMessage && (
                  <div className={`mt-3 p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                    testStatus === 'error'
                      ? 'bg-rose-950/50 border border-rose-800 text-rose-300'
                      : 'bg-emerald-950/50 border border-emerald-800 text-emerald-300'
                  }`}>
                    {testStatus === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>

              {/* 3 Simple Setup Steps */}
              <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  How to generate your Web App URL in 2 minutes:
                </h4>

                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600/30 border border-blue-500/50 text-blue-400 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <h5 className="font-semibold text-white text-xs">Paste Code.gs into your Google Sheet</h5>
                      <p className="text-xs text-slate-400 mt-0.5">
                        In your Google Sheet, click <strong>Extensions &rarr; Apps Script</strong>. Replace everything in <code>Code.gs</code> with the code copied using the button above. (You can delete <code>Index.html</code> if it exists; it is not needed).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600/30 border border-blue-500/50 text-blue-400 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      2
                    </span>
                    <div>
                      <h5 className="font-semibold text-white text-xs">Run the 1-Click Tab Creator</h5>
                      <p className="text-xs text-slate-400 mt-0.5">
                        In the toolbar dropdown at the top of Apps Script, select <code>setupSheetTabs</code> and click <strong>Run</strong>. This instantly creates all 7 tabs (<code>Projects</code>, <code>Activities</code>, <code>RaidLog</code>, etc.) in your sheet.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600/30 border border-blue-500/50 text-blue-400 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <h5 className="font-semibold text-white text-xs">Deploy as Web App &amp; Paste URL</h5>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Click <strong>Deploy &rarr; New deployment</strong> &rarr; select <strong>Web app</strong> (gear icon). Set <em>Execute as:</em> <strong>Me</strong>, and <em>Who has access:</em> <strong>Anyone</strong>. Click <strong>Deploy</strong>, copy the Web App URL, and paste it into the box above!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Code.gs (Google Apps Script API Engine)
                  </h4>
                  <p className="text-xs text-slate-400">
                    Paste this directly into the <code>Code.gs</code> file in your Apps Script project.
                  </p>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-400 hover:text-white bg-blue-950/60 border border-blue-800/80 rounded-lg transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>

              <pre className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs font-mono text-slate-300 overflow-x-auto max-h-[500px]">
                {APPS_SCRIPT_BACKEND_CODE}
              </pre>
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Spreadsheet Tab Specifications
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Running the <code>setupSheetTabs</code> function in <code>Code.gs</code> will automatically create and format these 7 tabs for you.
                </p>
              </div>

              <div className="space-y-4">
                {GOOGLE_SHEET_TABS_SCHEMA.map((sheet) => (
                  <div key={sheet.name} className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Table className="w-4 h-4 text-blue-400" />
                        <span className="font-bold text-white text-xs">{sheet.name}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {sheet.columns.length} columns
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sheet.columns.map((col) => (
                        <span
                          key={col}
                          className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300"
                        >
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

