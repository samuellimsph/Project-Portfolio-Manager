import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { ProjectStatus } from '../types';
import { STATUS_COLORS } from '../utils/constants';

interface ProjectStatusOption {
  value: ProjectStatus;
  label: string;
  dotColor: string;
  hoverClass: string;
}

const PROJECT_STATUS_OPTIONS: ProjectStatusOption[] = [
  {
    value: 'Not Started',
    label: 'NOT STARTED',
    dotColor: 'bg-slate-400',
    hoverClass: 'hover:bg-slate-800 hover:text-slate-100'
  },
  {
    value: 'On Track',
    label: 'ON TRACK',
    dotColor: 'bg-emerald-400',
    hoverClass: 'hover:bg-emerald-950/50 hover:text-emerald-300'
  },
  {
    value: 'At Risk',
    label: 'AT RISK',
    dotColor: 'bg-amber-400',
    hoverClass: 'hover:bg-amber-950/50 hover:text-amber-300'
  },
  {
    value: 'Overdue',
    label: 'OVERDUE',
    dotColor: 'bg-rose-400',
    hoverClass: 'hover:bg-rose-950/50 hover:text-rose-300'
  },
  {
    value: 'Completed',
    label: 'COMPLETED',
    dotColor: 'bg-blue-400',
    hoverClass: 'hover:bg-blue-950/50 hover:text-blue-300'
  }
];

interface ProjectStatusDropdownProps {
  status: ProjectStatus;
  onChange: (status: ProjectStatus) => void;
  size?: 'sm' | 'md';
}

export const ProjectStatusDropdown: React.FC<ProjectStatusDropdownProps> = ({
  status,
  onChange,
  size = 'md'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentOption =
    PROJECT_STATUS_OPTIONS.find((opt) => opt.value === status) || PROJECT_STATUS_OPTIONS[0];

  const updateMenuPosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 200;
    const dropdownWidth = size === 'sm' ? 160 : 176;

    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < dropdownHeight && rect.top > dropdownHeight;

    const top = openAbove ? rect.top - dropdownHeight - 4 : rect.bottom + 4;
    let left = size === 'sm' ? rect.left : rect.right - dropdownWidth;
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

  const menuDropdown =
    isOpen &&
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
        className={`${
          size === 'sm' ? 'w-40' : 'w-44'
        } bg-slate-900 border border-slate-700/90 rounded-lg shadow-2xl p-1 ring-1 ring-black/60 animate-in fade-in zoom-in-95 duration-100`}
        role="listbox"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 mb-0.5">
          {size === 'sm' ? 'Project Status' : 'Project Health'}
        </div>
        {PROJECT_STATUS_OPTIONS.map((option) => {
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
                option.hoverClass
              } ${isSelected ? 'bg-slate-800/80 font-bold' : ''}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full shrink-0 ${option.dotColor}`} />
                <span className="text-slate-200">{option.label}</span>
              </div>
              {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 ml-1" />}
            </button>
          );
        })}
      </div>,
      document.body
    );

  if (size === 'sm') {
    return (
      <div className="relative inline-block text-left">
        <button
          ref={buttonRef}
          type="button"
          onClick={handleToggle}
          className={`flex items-center gap-1.5 cursor-pointer text-[10px] font-bold uppercase tracking-wider rounded-full pl-2.5 pr-2 py-0.5 border border-transparent shadow-sm hover:brightness-110 transition-all ${
            STATUS_COLORS[status]
          }`}
          title={`Status: ${currentOption.label}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span>{currentOption.label}</span>
          <ChevronDown
            className={`w-3 h-3 text-current opacity-80 shrink-0 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {menuDropdown}
      </div>
    );
  }

  return (
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        className="flex items-center bg-slate-950 rounded-full pl-3 pr-2.5 py-1.5 border border-slate-800 shadow-inner hover:border-slate-700 transition-colors cursor-pointer shrink-0"
        title={`Change project status (currently ${currentOption.label})`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className={`w-2.5 h-2.5 rounded-full mr-2 ${STATUS_COLORS[status]}`} />
        <span className="text-slate-200 text-xs font-semibold tracking-wide pr-1">
          {currentOption.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {menuDropdown}
    </div>
  );
};
