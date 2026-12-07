import {
  Candidate,
  CandidateSource,
  PipelineStage,
  Requisition,
} from '../types/recruitment';

export const ACTIVE_STAGES: PipelineStage[] = [
  'Applied',
  'Screening',
  'Interview',
  'Offer',
];

export const ALL_STAGES: PipelineStage[] = [
  'Applied',
  'Screening',
  'Interview',
  'Offer',
  'Hired',
  'Rejected',
];

export const CANDIDATE_SOURCES: CandidateSource[] = [
  'LinkedIn',
  'Naukri',
  'Referral',
  'Campus',
  'Career Site',
];

export function isInProcessStage(stage: PipelineStage): boolean {
  return (
    stage === 'Applied' ||
    stage === 'Screening' ||
    stage === 'Interview' ||
    stage === 'Offer'
  );
}

export function getNextSequentialStage(stage: PipelineStage): PipelineStage | null {
  switch (stage) {
    case 'Applied':
      return 'Screening';
    case 'Screening':
      return 'Interview';
    case 'Interview':
      return 'Offer';
    case 'Offer':
      return 'Hired';
    default:
      return null;
  }
}

export function getNextRequisitionId(requisitions: Requisition[]): string {
  let maxNum = 100;
  for (const req of requisitions) {
    const match = /^REQ-(\d+)$/.exec(req.id);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `REQ-${maxNum + 1}`;
}

export function getNextCandidateId(candidates: Candidate[]): string {
  let maxNum = 0;
  for (const cand of candidates) {
    const match = /^CAN-(\d+)$/.exec(cand.id);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `CAN-${String(maxNum + 1).padStart(3, '0')}`;
}

export function getHiredCountForRequisition(
  candidates: Candidate[],
  requisitionId: string
): number {
  return candidates.filter(
    (c) => c.requisitionId === requisitionId && c.stage === 'Hired'
  ).length;
}

export function canMoveForwardFromStage(
  candidate: Candidate
): { allowed: boolean; nextStage: PipelineStage | null; reason?: string } {
  if (candidate.stage === 'Hired' || candidate.stage === 'Rejected') {
    return { allowed: false, nextStage: null, reason: 'Candidate is in a terminal stage.' };
  }

  if (candidate.stage === 'Offer') {
    return {
      allowed: false,
      nextStage: 'Hired',
      reason: 'Use Offer Decision (CTC + Accept/Decline) to finalize offer.',
    };
  }

  if (candidate.stage === 'Interview') {
    if (!candidate.interviewFeedback) {
      return {
        allowed: false,
        nextStage: 'Offer',
        reason: 'Save interview feedback with a Select decision first.',
      };
    }
    if (candidate.interviewFeedback.decision !== 'Select') {
      return {
        allowed: false,
        nextStage: 'Offer',
        reason: 'Interview decision is Reject — cannot advance to Offer.',
      };
    }
  }

  return {
    allowed: true,
    nextStage: getNextSequentialStage(candidate.stage),
  };
}

export function canAcceptCandidateOffer(
  candidate: Candidate,
  requisition: Requisition | undefined,
  candidates: Candidate[]
): { allowed: boolean; reason?: string } {
  if (!requisition) {
    return { allowed: false, reason: 'Associated requisition not found.' };
  }
  if (candidate.stage !== 'Offer') {
    return { allowed: false, reason: 'Candidate must be in Offer stage.' };
  }
  const hiredCount = getHiredCountForRequisition(candidates, requisition.id);
  if (hiredCount >= requisition.openings) {
    return {
      allowed: false,
      reason: `Cannot hire: ${requisition.id} already has ${hiredCount} of ${requisition.openings} openings filled. Never allow hires to exceed openings.`,
    };
  }
  return { allowed: true };
}

export function calculateDaysBetween(startDate: string, endDate: string): number | null {
  const startParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startDate);
  const endParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(endDate);
  if (!startParts || !endParts) return null;

  const startUtc = Date.UTC(
    Number(startParts[1]),
    Number(startParts[2]) - 1,
    Number(startParts[3])
  );
  const endUtc = Date.UTC(
    Number(endParts[1]),
    Number(endParts[2]) - 1,
    Number(endParts[3])
  );
  return Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24));
}

export interface RequisitionStageRow {
  requisitionId: string;
  title: string;
  department: string;
  status: Requisition['status'];
  openings: number;
  Applied: number;
  Screening: number;
  Interview: number;
  Offer: number;
  Hired: number;
  Rejected: number;
  total: number;
}

export interface SourceReportRow {
  source: CandidateSource;
  applicants: number;
  inProcess: number;
  hired: number;
  rejected: number;
  conversionPct: number;
}

export interface DaysToHireRow {
  candidateId: string;
  candidateName: string;
  requisitionId: string;
  requisitionTitle: string;
  approvalDate: string;
  acceptanceDate: string;
  daysToHire: number;
}

export function computeReports(requisitions: Requisition[], candidates: Candidate[]) {
  const reqRows: RequisitionStageRow[] = requisitions.map((req) => {
    const reqCands = candidates.filter((c) => c.requisitionId === req.id);
    const counts = {
      Applied: 0,
      Screening: 0,
      Interview: 0,
      Offer: 0,
      Hired: 0,
      Rejected: 0,
    };
    for (const c of reqCands) {
      counts[c.stage] += 1;
    }
    return {
      requisitionId: req.id,
      title: req.title,
      department: req.department,
      status: req.status,
      openings: req.openings,
      ...counts,
      total: reqCands.length,
    };
  });

  const reqTotals = reqRows.reduce(
    (acc, row) => ({
      openings: acc.openings + row.openings,
      Applied: acc.Applied + row.Applied,
      Screening: acc.Screening + row.Screening,
      Interview: acc.Interview + row.Interview,
      Offer: acc.Offer + row.Offer,
      Hired: acc.Hired + row.Hired,
      Rejected: acc.Rejected + row.Rejected,
      total: acc.total + row.total,
    }),
    {
      openings: 0,
      Applied: 0,
      Screening: 0,
      Interview: 0,
      Offer: 0,
      Hired: 0,
      Rejected: 0,
      total: 0,
    }
  );

  const sourceRows: SourceReportRow[] = CANDIDATE_SOURCES.map((source) => {
    const sc = candidates.filter((c) => c.source === source);
    const applicants = sc.length;
    const inProcess = sc.filter((c) => isInProcessStage(c.stage)).length;
    const hired = sc.filter((c) => c.stage === 'Hired').length;
    const rejected = sc.filter((c) => c.stage === 'Rejected').length;
    const conversionPct = applicants > 0 ? (hired / applicants) * 100 : 0;
    return { source, applicants, inProcess, hired, rejected, conversionPct };
  });

  const sourceTotalsBase = sourceRows.reduce(
    (acc, row) => ({
      applicants: acc.applicants + row.applicants,
      inProcess: acc.inProcess + row.inProcess,
      hired: acc.hired + row.hired,
      rejected: acc.rejected + row.rejected,
    }),
    { applicants: 0, inProcess: 0, hired: 0, rejected: 0 }
  );

  const sourceTotals = {
    ...sourceTotalsBase,
    conversionPct:
      sourceTotalsBase.applicants > 0
        ? (sourceTotalsBase.hired / sourceTotalsBase.applicants) * 100
        : 0,
  };

  const reqMap = new Map(requisitions.map((r) => [r.id, r]));
  const daysToHireRows: DaysToHireRow[] = candidates
    .filter((c) => c.stage === 'Hired' && c.acceptanceDate)
    .map((c) => {
      const req = reqMap.get(c.requisitionId);
      const approvalDate = req?.approvalDate ?? '';
      const acceptanceDate = c.acceptanceDate ?? '';
      const diff = calculateDaysBetween(approvalDate, acceptanceDate) ?? 0;
      return {
        candidateId: c.id,
        candidateName: c.name,
        requisitionId: c.requisitionId,
        requisitionTitle: req?.title ?? c.requisitionId,
        approvalDate,
        acceptanceDate,
        daysToHire: diff,
      };
    });

  const avgDaysToHire =
    daysToHireRows.length > 0
      ? daysToHireRows.reduce((sum, r) => sum + r.daysToHire, 0) / daysToHireRows.length
      : null;

  return {
    reqRows,
    reqTotals,
    sourceRows,
    sourceTotals,
    daysToHireRows,
    avgDaysToHire,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>
): void {
  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
