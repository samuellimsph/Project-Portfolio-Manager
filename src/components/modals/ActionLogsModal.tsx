import React from 'react';
import { X, ClipboardList, Clock, User, ShieldCheck } from 'lucide-react';
import { ActionLogEntry } from '../../types';

interface ActionLogsModalProps {
  logs: ActionLogEntry[];
  isLoading: boolean;
  onRefresh: () => void;
  onClose: () => void;
}

export const ActionLogsModal: React.FC<ActionLogsModalProps> = ({
  logs,
  isLoading,
  onRefresh,
  onClose
}) => {
  const getBadgeStyle = (actionType: string) => {
    switch (actionType) {
      case 'CREATE':
        return 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60';
      case 'UPDATE':
        return 'bg-blue-950/60 text-blue-300 border-blue-800/60';
      case 'DELETE':
        return 'bg-rose-950/60 text-rose-300 border-rose-800/60';
      case 'COMMENT':
        return 'bg-purple-950/60 text-purple-300 border-purple-800/60';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[80] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[80vh] animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-800/60 flex items-center justify-center">
              <ClipboardList className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Portfolio Audit & Action Log</h2>
              <p className="text-xs text-slate-400">
                Track changes across projects, milestones, RAID items, and comments
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onRefresh}
              className="text-xs px-2.5 py-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors border border-slate-700"
            >
              Refresh
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-12 text-center text-slate-400">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mb-2"></div>
              <p className="text-xs">Loading audit logs...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <ShieldCheck className="w-10 h-10 mx-auto mb-2 text-slate-600" />
              <p className="text-sm font-medium">No actions logged yet.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-950 sticky top-0 z-10 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Item</th>
                  <th className="py-3 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {logs.map((log, index) => (
                  <tr key={index} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap font-mono">
                      {new Date(log.timestamp).toLocaleDateString([], {
                        month: 'short',
                        day: '2-digit',
                        year: 'numeric'
                      })}{' '}
                      <span className="text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-blue-300 font-medium">
                      {log.email}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wide border ${getBadgeStyle(
                          log.actionType
                        )}`}
                      >
                        {log.actionType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-200 font-semibold max-w-[200px] truncate">
                      {log.targetName}
                    </td>
                    <td className="py-3 px-4 text-slate-400 max-w-sm">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
