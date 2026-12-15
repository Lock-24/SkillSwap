import { Check, ChevronDown, Coins } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getMemberBalance } from '../../utils/calculations';
import { Avatar } from '../common/Avatar';

export function MemberSwitcher() {
  const { members, transactions, currentMember, currentBalance, switchMember } = useApp();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 rounded-full border border-[var(--border-primary)] bg-[var(--surface-primary)] py-1.5 pl-1.5 pr-3 text-[var(--text-primary)] transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Switch demo member"
      >
        <Avatar member={currentMember} size="sm" />
        <div className="hidden text-left sm:block">
          <div className="text-xs font-semibold leading-tight text-[var(--text-primary)]">
            {currentMember.name}
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]">
            <Coins className="h-3 w-3" />
            <span>
              {currentBalance} {currentBalance === 1 ? 'credit' : 'credits'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-[var(--accent)] sm:hidden">
          <Coins className="h-3.5 w-3.5" />
          <span>{currentBalance}</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-[var(--text-secondary)] transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className="animate-scale-in absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-solid)] p-2 shadow-xl"
          role="listbox"
          aria-label="Demo members"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Switch Demo Member
          </div>
          <div className="mt-1 space-y-1">
            {members.map((member) => {
              const balance = getMemberBalance(member, transactions);
              const isSelected = member.id === currentMember.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    switchMember(member.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition ${
                    isSelected
                      ? 'bg-[var(--surface-secondary)] text-[var(--text-primary)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <Avatar member={member} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold">{member.name}</span>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                    </div>
                    <p className="truncate text-xs text-[var(--text-secondary)]">{member.role}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--border-primary)] bg-[var(--surface-primary)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                    {balance} cr
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
