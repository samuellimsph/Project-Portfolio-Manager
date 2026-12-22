import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { RaidStatus } from '../types';

interface RaidStatusOption {
  value: RaidStatus;
  label: string;
  dotColor: string;
  badgeStyle: string;
  itemHover: string;
}

const RAID_STATUS_OPTIONS: RaidStatusOption[] = [
  {
    value: 'Open',
    label: 'Open',
    dotColor: 'bg-amber-400',
    badgeStyle: 'text-amber-300 bg-amber-950/40 border-amber-800/50',
    itemHover: 'hover:bg-amber-950/50 hover:text-amber-200'
  },
  {
    value: 'Mitigated',
    label: 'Mitigated',
    dotColor: 'bg-blue-400',
    badgeStyle: 'text-blue-300 bg-blue-950/40 border-blue-800/50',
    itemHover: 'hover:bg-blue-950/50 hover:text-blue-200'
  },
  {
    value: 'Closed',
    label: 'Closed',
    dotColor: 'bg-slate-400',
    badgeStyle: 'text-slate-400 bg-slate-800/60 border-slate-700/60 line-through opacity-70',
    itemHover: 'hover:bg-slate-800/80 hover:text-slate-200'
  }
];

interface RaidStatusDropdownProps {
  status: RaidStatus;
  onChange: (status: RaidStatus) => void;
  disabled?: boolean;
}

export const RaidStatusDropdown: React.FC<RaidStatusDropdownProps> = ({
  status,
  onChange,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentOption =
    RAID_STATUS_OPTIONS.find((opt) => opt.value === status) || RAID_STATUS_OPTIONS[0];

  const updateMenuPosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dropdownHeight = 130;
    const dropdownWidth = 128; // w-32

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
    <div className="relative inline-block text-left w-24">
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        className={`w-full flex items-center justify-between gap-1 text-[11px] font-semibold rounded py-1 px-2 border shadow-sm transition-all focus:outline-none focus:ring-1 focus:ring-blue-500/50 hover:brightness-110 cursor-pointer ${
          currentOption.badgeStyle
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        title={`Status: ${currentOption.label}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-1.5 truncate">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentOption.dotColor}`} />
          <span className="truncate">{currentOption.label}</span>
        </div>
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
            className="w-32 bg-slate-900 border border-slate-700/90 rounded-lg shadow-2xl p-1 ring-1 ring-black/60 animate-in fade-in zoom-in-95 duration-100"
            role="listbox"
            onClick={(e) => e.stopPropagation()}
          >
            {RAID_STATUS_OPTIONS.map((option) => {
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
                    <span className="text-slate-200">{option.label}</span>
                  </div>
                  {isSelected && <Check className="w-3 h-3 text-blue-400 shrink-0 ml-1" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};
