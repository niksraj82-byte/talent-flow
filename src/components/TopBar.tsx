import { useState } from 'react';
import { Menu, RotateCcw } from 'lucide-react';
import { NavSection, Role } from '../types/recruitment';

interface TopBarProps {
  activeSection: NavSection;
  role: Role;
  onChangeRole: (role: Role) => void;
  onResetSampleData: () => void;
  onOpenMobileNav: () => void;
}

const ROLES: Role[] = ['Hiring Manager', 'HR Head', 'Recruiter'];

export function TopBar({
  activeSection,
  role,
  onChangeRole,
  onResetSampleData,
  onOpenMobileNav,
}: TopBarProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 -ml-1 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-400 hidden sm:inline">TalentFlow</span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <h1 className="font-display text-base font-semibold text-slate-900 truncate">
              {activeSection}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <label
              htmlFor="role-selector"
              className="text-xs font-medium text-slate-500 hidden md:inline whitespace-nowrap"
            >
              Role
            </label>
            <select
              id="role-selector"
              value={role}
              onChange={(e) => onChangeRole(e.target.value as Role)}
              className="h-9 px-3 text-xs sm:text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset sample data</span>
          </button>
        </div>
      </header>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <div className="space-y-1.5">
              <h2
                id="reset-dialog-title"
                className="font-display text-base font-semibold text-slate-900"
              >
                Reset sample data
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                This restores the original 4 requisitions and 24 synthetic candidates in
                localStorage. Any requisitions, candidates, feedback, or offers you added
                will be cleared.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSampleData();
                  setConfirmOpen(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                Reset data
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
