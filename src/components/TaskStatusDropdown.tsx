import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { TaskStatus } from '../types';

interface TaskStatusOption {
  value: TaskStatus;
  label: string;
  dotColor: string;
  activeBadge: string;
  itemHover: string;
  textColor: string;
}

const STATUS_OPTIONS: TaskStatusOption[] = [
  {
    value: 'Pending',
    label: 'PENDING',
    dotColor: 'bg-slate-400',
    activeBadge: 'text-slate-300 bg-slate-800/90 border-slate-700',
    itemHover: 'hover:bg-slate-800/90 hover:text-slate-100',
    textColor: 'text-slate-300'
  },
  {
    value: 'In Progress',
    label: 'IN PROG',
    dotColor: 'bg-blue-400',
    activeBadge: 'text-blue-300 bg-blue-950/80 border-blue-700/60',
    itemHover: 'hover:bg-blue-950/70 hover:text-blue-200',
    textColor: 'text-blue-300'
  },
  {
    value: 'Blocked',
    label: 'BLOCKED',
    dotColor: 'bg-rose-400',
    activeBadge: 'text-rose-300 bg-rose-950/80 border-rose-700/60',
    itemHover: 'hover:bg-rose-950/70 hover:text-rose-200',
    textColor: 'text-rose-300'
  },
  {
    value: 'Completed',
    label: 'DONE',
    dotColor: 'bg-emerald-400',
    activeBadge: 'text-emerald-300 bg-emerald-950/80 border-emerald-700/60',
    itemHover: 'hover:bg-emerald-950/70 hover:text-emerald-200',
    textColor: 'text-emerald-300'
  }
];

interface TaskStatusDropdownProps {
  status: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
}

export const TaskStatusDropdown: React.FC<TaskStatusDropdownProps> = ({
  status,
  onChange,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentOption = STATUS_OPTIONS.find((opt) => opt.value === status) || STATUS_OPTIONS[0];

  const updateMenuPosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 160;
    const dropdownWidth = 144; // w-36

    // Determine if it should open upwards or downwards
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < dropdownHeight && rect.top > dropdownHeight;

    const top = openAbove ? rect.top - dropdownHeight - 4 : rect.bottom + 4;
    let left = rect.right - dropdownWidth;
    if (left < 8) left = 8;
    if (left + dropdownWidth > window.innerWidth - 8) {
      left = window.innerWidth - dropdownWidth - 8;
    }

    setMenuPosition({ top, left });
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOpen) {
      setIsOpen(false);
    } else {
      updateMenuPosition();
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        buttonRef.current &&
        !buttonRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        className={`flex items-center gap-1.5 text-[10px] font-bold rounded py-0.5 px-2 border shadow-sm transition-all focus:outline-none focus:ring-1 focus:ring-blue-500/50 hover:brightness-110 cursor-pointer ${
          currentOption.activeBadge
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        title={`Change status (currently ${currentOption.label})`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentOption.dotColor}`} />
        <span>{currentOption.label}</span>
        <ChevronDown
          className={`w-2.5 h-2.5 text-current opacity-70 shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
              zIndex: 99999
            }}
            className="w-36 bg-slate-900 border border-slate-700/90 rounded-lg shadow-2xl p-1 ring-1 ring-black/60 animate-in fade-in zoom-in-95 duration-100"
            role="listbox"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 mb-0.5">
              Set Status
            </div>
            {STATUS_OPTIONS.map((option) => {
              const isSelected = option.value === status;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 text-[11px] font-semibold flex items-center justify-between rounded-md transition-colors ${
                    option.itemHover
                  } ${isSelected ? 'bg-slate-800/80 font-bold' : ''}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${option.dotColor}`} />
                    <span className={option.textColor}>{option.label}</span>
                  </div>
                  {isSelected && <Check className="w-3 h-3 text-blue-400 shrink-0 ml-1" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
