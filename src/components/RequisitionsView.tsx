import { useMemo, useState } from 'react';
import { AlertCircle, Check, Plus, Search, X } from 'lucide-react';
import {
  ActionResult,
  Candidate,
  Requisition,
  RequisitionStatus,
  Role,
} from '../types/recruitment';
import {
  getHiredCountForRequisition,
  getNextRequisitionId,
} from '../utils/recruitmentLogic';
import { RequisitionStatusLabel } from './StatusTag';

interface RequisitionsViewProps {
  requisitions: Requisition[];
  candidates: Candidate[];
  role: Role;
  onCreateRequisition: (input: {
    title: string;
    department: string;
    openings: number;
    approvalDate: string;
  }) => ActionResult;
  onApproveRequisition: (requisitionId: string) => ActionResult;
}

const STATUS_FILTERS: Array<'All' | RequisitionStatus> = [
  'All',
  'Open',
  'Pending',
  'Filled',
];

export function RequisitionsView({
  requisitions,
  candidates,
  role,
  onCreateRequisition,
  onApproveRequisition,
}: RequisitionsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | RequisitionStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [openings, setOpenings] = useState('1');
  const [approvalDate, setApprovalDate] = useState('2026-12-03');
  const [formError, setFormError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const nextId = useMemo(() => getNextRequisitionId(requisitions), [requisitions]);

  const filteredRequisitions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requisitions.filter((req) => {
      if (statusFilter !== 'All' && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.id.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q)
      );
    });
  }, [requisitions, statusFilter, searchQuery]);

  const pendingCount = requisitions.filter((r) => r.status === 'Pending').length;

  function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const parsedOpenings = Number.parseInt(openings, 10);
    const result = onCreateRequisition({
      title,
      department,
      openings: parsedOpenings,
      approvalDate,
    });
    if (!result.ok) {
      setFormError(result.error ?? 'Could not create requisition.');
      return;
    }
    setTitle('');
    setDepartment('');
    setOpenings('1');
    setApprovalDate('2026-12-03');
    setCreateOpen(false);
  }

  function handleApprove(reqId: string) {
    setBannerError(null);
    const result = onApproveRequisition(reqId);
    if (!result.ok) {
      setBannerError(result.error ?? 'Failed to approve requisition.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Requisitions
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Create new hiring requests as Pending. Only HR Head can approve them to Open.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setCreateOpen(true);
          }}
          className="h-10 px-4 inline-flex items-center gap-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Requisition</span>
        </button>
      </div>

      {pendingCount > 0 && role !== 'HR Head' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            There {pendingCount === 1 ? 'is' : 'are'} {pendingCount} pending{' '}
            {pendingCount === 1 ? 'requisition' : 'requisitions'}. Switch the top-bar
            role selector to <span className="font-semibold">HR Head</span> to approve.
          </span>
        </div>
      )}

      {bannerError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-red-700">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerError(null)}
            className="p-1 rounded hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg self-start">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, title, or department"
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Requisitions Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Req ID</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4 text-right">Openings</th>
                <th className="py-3 px-4 text-right">Hired</th>
                <th className="py-3 px-4 text-right">Applicants</th>
                <th className="py-3 px-4">Approval Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequisitions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 px-5 text-center text-sm text-slate-500">
                    No requisitions match your current filter.
                  </td>
                </tr>
              ) : (
                filteredRequisitions.map((req) => {
                  const hiredCount = getHiredCountForRequisition(candidates, req.id);
                  const applicantCount = candidates.filter(
                    (c) => c.requisitionId === req.id
                  ).length;
                  const canApprove = req.status === 'Pending' && role === 'HR Head';

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                        {req.id}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        {req.title}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{req.department}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        {req.openings}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        {hiredCount}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                        {applicantCount}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {req.approvalDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <RequisitionStatusLabel status={req.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {req.status === 'Pending' ? (
                          <button
                            type="button"
                            onClick={() => handleApprove(req.id)}
                            disabled={!canApprove}
                            title={
                              canApprove
                                ? 'Approve requisition to Open'
                                : 'Only HR Head can approve'
                            }
                            className={`h-8 px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                              canApprove
                                ? 'bg-blue-700 text-white hover:bg-blue-800 cursor-pointer'
                                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{canApprove ? 'Approve' : 'HR Head only'}</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Requisition Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-req-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3
                  id="new-req-title"
                  className="font-display text-lg font-semibold text-slate-900"
                >
                  Create Requisition
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assigned ID: <span className="font-mono font-medium">{nextId}</span> ·
                  Initial status: Pending
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 flex items-center gap-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="req-title"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Job Title
                </label>
                <input
                  id="req-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cloud Data Engineer"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="req-department"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Department
                </label>
                <input
                  id="req-department"
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Technology"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="req-openings"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Openings
                  </label>
                  <input
                    id="req-openings"
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={openings}
                    onChange={(e) => setOpenings(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="req-approval-date"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Approval Date
                  </label>
                  <input
                    id="req-approval-date"
                    type="date"
                    required
                    value={approvalDate}
                    onChange={(e) => setApprovalDate(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Create Pending Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
