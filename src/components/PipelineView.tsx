import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  FileCheck2,
  Search,
  X,
} from 'lucide-react';
import {
  ActionResult,
  Candidate,
  InterviewFeedback,
  OfferDecision,
  PipelineStage,
  Requisition,
} from '../types/recruitment';
import {
  ALL_STAGES,
  canMoveForwardFromStage,
  formatCurrencyINR,
} from '../utils/recruitmentLogic';
import { CandidateActionModal } from './CandidateActionModal';

interface PipelineViewProps {
  requisitions: Requisition[];
  candidates: Candidate[];
  onAdvanceCandidate: (candidateId: string) => ActionResult;
  onRejectCandidate: (candidateId: string) => ActionResult;
  onSaveInterviewFeedback: (
    candidateId: string,
    feedback: InterviewFeedback
  ) => ActionResult;
  onRespondToOffer: (
    candidateId: string,
    input: { annualCTC: number; decision: OfferDecision; responseDate: string }
  ) => ActionResult;
}

const STAGE_HEADER_ACCENT: Record<PipelineStage, string> = {
  Applied: 'text-slate-700',
  Screening: 'text-blue-700',
  Interview: 'text-amber-700',
  Offer: 'text-indigo-700',
  Hired: 'text-emerald-700',
  Rejected: 'text-red-700',
};

export function PipelineView({
  requisitions,
  candidates,
  onAdvanceCandidate,
  onRejectCandidate,
  onSaveInterviewFeedback,
  onRespondToOffer,
}: PipelineViewProps) {
  const [reqFilter, setReqFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const reqMap = useMemo(
    () => new Map(requisitions.map((r) => [r.id, r])),
    [requisitions]
  );

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((c) => {
      if (reqFilter !== 'All' && c.requisitionId !== reqFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    });
  }, [candidates, reqFilter, searchQuery]);

  const candidatesByStage = useMemo(() => {
    const map = new Map<PipelineStage, Candidate[]>();
    for (const st of ALL_STAGES) {
      map.set(st, []);
    }
    for (const c of filteredCandidates) {
      map.get(c.stage)?.push(c);
    }
    return map;
  }, [filteredCandidates]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  function handleQuickAdvance(candidateId: string) {
    setActionError(null);
    const res = onAdvanceCandidate(candidateId);
    if (!res.ok) {
      setActionError(res.error ?? 'Could not advance stage.');
    }
  }

  function handleQuickReject(candidateId: string) {
    setActionError(null);
    const res = onRejectCandidate(candidateId);
    if (!res.ok) {
      setActionError(res.error ?? 'Could not reject candidate.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Recruitment Pipeline
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Advance candidates one stage at a time. Interview Select decision is required
            before Offer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate"
              className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <select
            aria-label="Filter pipeline by requisition"
            value={reqFilter}
            onChange={(e) => setReqFilter(e.target.value)}
            className="h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          >
            <option value="All">All Requisitions ({candidates.length})</option>
            {requisitions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} · {r.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-sm text-red-700">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="p-1 rounded hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Horizontal Stage Board */}
      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-6 gap-4 min-w-[1440px]">
          {ALL_STAGES.map((stage) => {
            const stageCandidates = candidatesByStage.get(stage) ?? [];
            return (
              <section
                key={stage}
                className="bg-slate-100/80 border border-slate-200 rounded-xl flex flex-col min-h-[520px]"
              >
                <div className="px-3.5 py-3 border-b border-slate-200 bg-white rounded-t-xl flex items-center justify-between">
                  <h3
                    className={`font-display text-sm font-semibold ${STAGE_HEADER_ACCENT[stage]}`}
                  >
                    {stage}
                  </h3>
                  <span className="font-mono tabular-nums text-xs font-medium text-slate-500">
                    {stageCandidates.length}
                  </span>
                </div>

                <div className="p-2.5 space-y-2.5 flex-1">
                  {stageCandidates.length === 0 ? (
                    <div className="py-8 px-3 text-center text-xs text-slate-400">
                      No candidates in {stage}
                    </div>
                  ) : (
                    stageCandidates.map((cand) => {
                      const req = reqMap.get(cand.requisitionId);
                      const moveCheck = canMoveForwardFromStage(cand);

                      return (
                        <article
                          key={cand.id}
                          className="bg-white border border-slate-200 rounded-lg p-3 space-y-2.5 hover:border-slate-300 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCandidateId(cand.id)}
                            className="w-full text-left space-y-1 cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                              <span className="font-mono font-medium text-slate-700">
                                {cand.id}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{cand.source}</span>
                            </div>
                            <div className="font-medium text-sm text-slate-900 truncate">
                              {cand.name}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              <span className="font-mono text-slate-700">
                                {cand.requisitionId}
                              </span>
                              {req ? ` · ${req.title}` : ''}
                            </div>
                          </button>

                          {/* Stage-specific contextual line */}
                          {cand.stage === 'Interview' && (
                            <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                              {cand.interviewFeedback ? (
                                <span
                                  className={
                                    cand.interviewFeedback.decision === 'Select'
                                      ? 'text-emerald-700 font-medium'
                                      : 'text-red-700 font-medium'
                                  }
                                >
                                  {cand.interviewFeedback.decision} ·{' '}
                                  {cand.interviewFeedback.rating}/5
                                </span>
                              ) : (
                                <span className="text-amber-700">
                                  Feedback required before Offer
                                </span>
                              )}
                            </div>
                          )}

                          {cand.stage === 'Offer' && (
                            <div className="text-[11px] text-indigo-700 pt-1 border-t border-slate-100">
                              Enter CTC &amp; Accept/Decline
                            </div>
                          )}

                          {cand.stage === 'Hired' && (
                            <div className="text-[11px] text-emerald-700 pt-1 border-t border-slate-100 font-mono tabular-nums">
                              Accepted {cand.acceptanceDate ?? '—'}
                              {cand.offerDetails
                                ? ` · ${formatCurrencyINR(cand.offerDetails.annualCTC)}`
                                : ''}
                            </div>
                          )}

                          {/* Action Buttons */}
                          {cand.stage !== 'Hired' && cand.stage !== 'Rejected' && (
                            <div className="pt-1 flex items-center gap-1.5 flex-wrap">
                              {(cand.stage === 'Applied' ||
                                cand.stage === 'Screening') && (
                                <button
                                  type="button"
                                  onClick={() => handleQuickAdvance(cand.id)}
                                  className="flex-1 h-7 px-2 inline-flex items-center justify-center gap-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  <span>{moveCheck.nextStage}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}

                              {cand.stage === 'Interview' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCandidateId(cand.id)}
                                    className="h-7 px-2 inline-flex items-center gap-1 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    <ClipboardCheck className="w-3 h-3" />
                                    <span>Feedback</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleQuickAdvance(cand.id)}
                                    title={moveCheck.reason ?? 'Advance to Offer'}
                                    className={`flex-1 h-7 px-2 inline-flex items-center justify-center gap-1 text-xs font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                                      moveCheck.allowed
                                        ? 'text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100'
                                        : 'text-slate-400 bg-slate-50 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    <span>Offer</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                </>
                              )}

                              {cand.stage === 'Offer' && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedCandidateId(cand.id)}
                                  className="flex-1 h-7 px-2 inline-flex items-center justify-center gap-1 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded hover:bg-indigo-100 transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  <FileCheck2 className="w-3 h-3" />
                                  <span>Offer Decision</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleQuickReject(cand.id)}
                                className="h-7 px-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded hover:bg-red-50 transition-colors whitespace-nowrap cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <CandidateActionModal
        candidate={selectedCandidate}
        requisition={
          selectedCandidate ? reqMap.get(selectedCandidate.requisitionId) : undefined
        }
        allCandidates={candidates}
        onClose={() => setSelectedCandidateId(null)}
        onAdvanceCandidate={onAdvanceCandidate}
        onRejectCandidate={onRejectCandidate}
        onSaveInterviewFeedback={onSaveInterviewFeedback}
        onRespondToOffer={onRespondToOffer}
      />
    </div>
  );
}
