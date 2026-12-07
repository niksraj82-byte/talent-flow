import { ArrowRight } from 'lucide-react';
import { Candidate, NavSection, Requisition, Role } from '../types/recruitment';
import {
  ALL_STAGES,
  getHiredCountForRequisition,
  isInProcessStage,
} from '../utils/recruitmentLogic';
import { RequisitionStatusLabel } from './StatusTag';

interface DashboardViewProps {
  requisitions: Requisition[];
  candidates: Candidate[];
  role: Role;
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  requisitions,
  candidates,
  role,
  onNavigate,
}: DashboardViewProps) {
  const openRequisitionsCount = requisitions.filter((r) => r.status === 'Open').length;
  const pendingRequisitionsCount = requisitions.filter(
    (r) => r.status === 'Pending'
  ).length;
  const totalCandidatesCount = candidates.length;
  const inProcessCount = candidates.filter((c) => isInProcessStage(c.stage)).length;
  const hiredCount = candidates.filter((c) => c.stage === 'Hired').length;

  const kpis = [
    {
      label: 'Open Requisitions',
      value: openRequisitionsCount,
      detail: `${requisitions.length} total requisitions`,
      action: () => onNavigate('Requisitions'),
    },
    {
      label: 'Total Candidates',
      value: totalCandidatesCount,
      detail: 'Across all requisitions',
      action: () => onNavigate('Candidates'),
    },
    {
      label: 'In Process',
      value: inProcessCount,
      detail: 'Applied through Offer',
      action: () => onNavigate('Pipeline'),
    },
    {
      label: 'Hired',
      value: hiredCount,
      detail: `${candidates.filter((c) => c.stage === 'Rejected').length} rejected`,
      action: () => onNavigate('Reports'),
    },
  ];

  const stageCounts = ALL_STAGES.map((stage) => ({
    stage,
    count: candidates.filter((c) => c.stage === stage).length,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Recruitment Overview
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Active role: <span className="font-medium text-slate-900">{role}</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>Simulated prototype - synthetic data only</span>
          </p>
        </div>
        {pendingRequisitionsCount > 0 && (
          <button
            type="button"
            onClick={() => onNavigate('Requisitions')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-lg hover:bg-amber-100/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {pendingRequisitionsCount} pending{' '}
              {pendingRequisitionsCount === 1 ? 'requisition' : 'requisitions'} awaiting
              HR Head approval
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.action}
            className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <p className="text-sm font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {kpi.value}
            </p>
            <p className="mt-2 text-xs text-slate-500">{kpi.detail}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Requisition Fulfillment Table */}
        <section className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Requisition Status
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Openings filled and active applicant volume per role
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('Requisitions')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Manage requisitions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-5">ID</th>
                  <th className="py-2.5 px-4">Role & Department</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Hired / Openings</th>
                  <th className="py-2.5 px-5 text-right">Applicants</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requisitions.map((req) => {
                  const reqCands = candidates.filter(
                    (c) => c.requisitionId === req.id
                  );
                  const hired = getHiredCountForRequisition(candidates, req.id);
                  return (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                        {req.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{req.title}</div>
                        <div className="text-xs text-slate-500">{req.department}</div>
                      </td>
                      <td className="py-3 px-4">
                        <RequisitionStatusLabel status={req.status} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {hired} / {req.openings}
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-800">
                        {reqCands.length}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Stage Distribution */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Pipeline Breakdown
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Candidate count by current stage
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('Pipeline')}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>Open pipeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {stageCounts.map(({ stage, count }) => {
                const pct =
                  totalCandidatesCount > 0
                    ? Math.round((count / totalCandidatesCount) * 100)
                    : 0;
                const barColor =
                  stage === 'Hired'
                    ? 'bg-emerald-600'
                    : stage === 'Rejected'
                      ? 'bg-red-500'
                      : stage === 'Offer'
                        ? 'bg-indigo-600'
                        : stage === 'Interview'
                          ? 'bg-amber-500'
                          : 'bg-blue-600';

                return (
                  <div key={stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{stage}</span>
                      <span className="font-mono tabular-nums text-slate-600">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total pipeline volume</span>
            <span className="font-mono tabular-nums font-medium text-slate-900">
              {totalCandidatesCount} candidates
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
