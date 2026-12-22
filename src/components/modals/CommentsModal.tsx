import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare } from 'lucide-react';
import { CommentItem } from '../../types';

interface CommentsModalProps {
  title: string;
  subtitle: string;
  comments: CommentItem[];
  currentUser: string;
  onAddComment: (text: string) => void;
  onClose: () => void;
}

export const CommentsModal: React.FC<CommentsModalProps> = ({
  title,
  subtitle,
  comments,
  currentUser,
  onAddComment,
  onClose
}) => {
  const [text, setText] = useState('');
  const commentsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSend = () => {
    if (!text.trim()) return;
    onAddComment(text.trim());
    setText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 z-[80] flex items-center justify-center backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col h-[75vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-950/80 border border-blue-800/60 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">{title}</h2>
              <p className="text-xs text-slate-400 truncate">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/60">
          {comments.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="w-10 h-10 text-slate-700 mb-2 stroke-1" />
              <p className="text-sm text-slate-400 font-medium">No discussion messages yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Post an update, decision record, or question below.
              </p>
            </div>
          ) : (
            comments.map((comment) => {
              const isMe = comment.userEmail?.toLowerCase() === currentUser?.toLowerCase();
              return (
                <div
                  key={comment.id}
                  className={`flex flex-col w-full ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 shadow-sm text-sm ${
                      isMe
                        ? 'bg-blue-600 text-white rounded-br-xs'
                        : 'bg-slate-800 border border-slate-700/80 text-slate-100 rounded-bl-xs'
                    }`}
                  >
                    <div
                      className={`text-[10px] font-bold mb-1 ${
                        isMe ? 'text-blue-200' : 'text-blue-400'
                      }`}
                    >
                      {isMe ? 'You' : comment.userEmail}
                    </div>
                    <div className="whitespace-pre-wrap leading-relaxed break-words">
                      {comment.commentText}
                    </div>
                    <div
                      className={`text-[9px] mt-1 text-right ${
                        isMe ? 'text-blue-200/80' : 'text-slate-400'
                      }`}
                    >
                      {new Date(comment.timestamp).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric'
                      })}{' '}
                      {new Date(comment.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={commentsEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-slate-800 bg-slate-900 flex items-end gap-2">
          <textarea
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type comment or status update (Enter to send)..."
            className="flex-1 max-h-24 bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none resize-none"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white flex items-center justify-center shrink-0 transition-colors shadow-sm"
            title="Send comment"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
