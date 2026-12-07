import { PipelineStage, RequisitionStatus } from '../types/recruitment';

const REQUISITION_STYLES: Record<RequisitionStatus, string> = {
  Open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Filled: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STAGE_STYLES: Record<PipelineStage, string> = {
  Applied: 'bg-slate-100 text-slate-700 border-slate-200',
  Screening: 'bg-blue-50 text-blue-700 border-blue-200',
  Interview: 'bg-amber-50 text-amber-700 border-amber-200',
  Offer: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Hired: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

export function RequisitionStatusLabel({ status }: { status: RequisitionStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap ${REQUISITION_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function StageLabel({ stage }: { stage: PipelineStage }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap ${STAGE_STYLES[stage]}`}
    >
      {stage}
    </span>
  );
}
