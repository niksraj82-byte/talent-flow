import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Check, Star, X } from 'lucide-react';
import {
  ActionResult,
  Candidate,
  InterviewDecision,
  InterviewFeedback,
  OfferDecision,
  Requisition,
} from '../types/recruitment';
import {
  canAcceptCandidateOffer,
  canMoveForwardFromStage,
  formatCurrencyINR,
  getHiredCountForRequisition,
} from '../utils/recruitmentLogic';
import { StageLabel } from './StatusTag';

interface CandidateActionModalProps {
  candidate: Candidate | null;
  requisition: Requisition | undefined;
  allCandidates: Candidate[];
  onClose: () => void;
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

export function CandidateActionModal({
  candidate,
  requisition,
  allCandidates,
  onClose,
  onAdvanceCandidate,
  onRejectCandidate,
  onSaveInterviewFeedback,
  onRespondToOffer,
}: CandidateActionModalProps) {
  const [feedbackDate, setFeedbackDate] = useState('2026-12-03');
  const [rating, setRating] = useState<number>(4);
  const [decision, setDecision] = useState<InterviewDecision>('Select');
  const [feedbackSavedMsg, setFeedbackSavedMsg] = useState<string | null>(null);

  const [annualCTC, setAnnualCTC] = useState('1200000');
  const [responseDate, setResponseDate] = useState('2026-12-03');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!candidate) return;
    setError(null);
    setFeedbackSavedMsg(null);
    setFeedbackDate(candidate.interviewFeedback?.date ?? '2026-12-03');
    setRating(candidate.interviewFeedback?.rating ?? 4);
    setDecision(candidate.interviewFeedback?.decision ?? 'Select');
    setAnnualCTC(
      candidate.offerDetails?.annualCTC
        ? String(candidate.offerDetails.annualCTC)
        : '1200000'
    );
    setResponseDate(candidate.offerDetails?.responseDate ?? '2026-12-03');
  }, [candidate]);

  if (!candidate) return null;

  const moveCheck = canMoveForwardFromStage(candidate);
  const offerAcceptCheck = canAcceptCandidateOffer(
    candidate,
    requisition,
    allCandidates
  );
  const hiredCount = requisition
    ? getHiredCountForRequisition(allCandidates, requisition.id)
    : 0;

  function handleSaveFeedback(e: React.FormEvent) {
    e.preventDefault();
    if (!candidate) return;
    setError(null);
    setFeedbackSavedMsg(null);
    const res = onSaveInterviewFeedback(candidate.id, {
      date: feedbackDate,
      rating,
      decision,
    });
    if (!res.ok) {
      setError(res.error ?? 'Failed to save interview feedback.');
      return;
    }
    setFeedbackSavedMsg(
      decision === 'Select'
        ? 'Feedback saved (Select). Candidate can now move to Offer.'
        : 'Feedback saved (Reject). Candidate cannot move to Offer.'
    );
  }

  function handleAdvance() {
    if (!candidate) return;
    setError(null);
    const res = onAdvanceCandidate(candidate.id);
    if (!res.ok) {
      setError(res.error ?? 'Could not advance candidate.');
    }
  }

  function handleReject() {
    if (!candidate) return;
    setError(null);
    const res = onRejectCandidate(candidate.id);
    if (!res.ok) {
      setError(res.error ?? 'Could not reject candidate.');
    }
  }

  function handleOfferDecision(offerDecision: OfferDecision) {
    if (!candidate) return;
    setError(null);
    const parsedCTC = Number(annualCTC);
    const res = onRespondToOffer(candidate.id, {
      annualCTC: parsedCTC,
      decision: offerDecision,
      responseDate,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not record offer response.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-medium text-slate-700">{candidate.id}</span>
              <span aria-hidden="true">·</span>
              <span>{candidate.source}</span>
              <span aria-hidden="true">·</span>
              <StageLabel stage={candidate.stage} />
            </div>
            <h3
              id="candidate-modal-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              {candidate.name}
            </h3>
            <p className="text-sm text-slate-600">{candidate.email}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close candidate details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Requisition Summary */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="text-slate-500">Requisition: </span>
              <span className="font-mono font-medium text-slate-800">
                {candidate.requisitionId}
              </span>
              {requisition && (
                <span className="text-slate-700"> · {requisition.title}</span>
              )}
            </div>
            {requisition && (
              <div className="font-mono tabular-nums text-slate-600">
                Openings: {hiredCount}/{requisition.openings} hired ({requisition.status})
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {feedbackSavedMsg && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2 text-xs text-emerald-800">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{feedbackSavedMsg}</span>
            </div>
          )}

          {/* Applied / Screening Actions */}
          {(candidate.stage === 'Applied' || candidate.stage === 'Screening') && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Move one stage forward in the pipeline, or reject before hire.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAdvance}
                  className="h-10 px-4 inline-flex items-center gap-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  <span>Move to {moveCheck.nextStage}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="h-10 px-4 inline-flex items-center gap-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                >
                  <span>Reject Candidate</span>
                </button>
              </div>
            </div>
          )}

          {/* F4 Interview Feedback */}
          {candidate.stage === 'Interview' && (
            <div className="space-y-5">
              <form onSubmit={handleSaveFeedback} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    Interview Feedback
                  </h4>
                  {candidate.interviewFeedback && (
                    <span className="text-xs text-slate-500">
                      Saved: {candidate.interviewFeedback.decision} (
                      {candidate.interviewFeedback.rating}/5 on{' '}
                      {candidate.interviewFeedback.date})
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="fb-date"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Interview Date
                    </label>
                    <input
                      id="fb-date"
                      type="date"
                      required
                      value={feedbackDate}
                      onChange={(e) => setFeedbackDate(e.target.value)}
                      className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Rating (1–5)
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRating(val)}
                          className={`h-10 flex-1 inline-flex items-center justify-center gap-1 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer ${
                            rating === val
                              ? 'bg-blue-700 text-white border-blue-700'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              rating === val
                                ? 'fill-white text-white'
                                : 'text-amber-500'
                            }`}
                          />
                          <span>{val}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-1.5">
                    Interview Decision
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Select', 'Reject'] as InterviewDecision[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDecision(opt)}
                        className={`h-10 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                          decision === opt
                            ? opt === 'Select'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-red-50 text-red-800 border-red-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <button
                    type="submit"
                    className="h-9 px-4 text-xs font-medium text-slate-900 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    Save Feedback
                  </button>
                </div>
              </form>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                  {moveCheck.allowed
                    ? 'Saved Select decision verified.'
                    : moveCheck.reason}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReject}
                    className="h-9 px-3.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={handleAdvance}
                    disabled={!moveCheck.allowed}
                    className={`h-9 px-4 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg transition-colors ${
                      moveCheck.allowed
                        ? 'bg-blue-700 text-white hover:bg-blue-800 cursor-pointer'
                        : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <span>Move to Offer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* F5 Offer Management */}
          {candidate.stage === 'Offer' && (
            <div className="space-y-4">
              {candidate.interviewFeedback && (
                <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
                  Interview feedback: <span className="font-medium text-slate-900">{candidate.interviewFeedback.decision}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  Rating {candidate.interviewFeedback.rating}/5
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {candidate.interviewFeedback.date}
                </div>
              )}

              {!offerAcceptCheck.allowed && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{offerAcceptCheck.reason}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="offer-ctc"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Annual CTC (INR)
                  </label>
                  <input
                    id="offer-ctc"
                    type="number"
                    min={1}
                    step={10000}
                    required
                    value={annualCTC}
                    onChange={(e) => setAnnualCTC(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="offer-date"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Response Date
                  </label>
                  <input
                    id="offer-date"
                    type="date"
                    required
                    value={responseDate}
                    onChange={(e) => setResponseDate(e.target.value)}
                    className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleOfferDecision('Decline')}
                  className="h-10 px-4 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                >
                  Decline Offer (Reject)
                </button>
                <button
                  type="button"
                  onClick={() => handleOfferDecision('Accept')}
                  className={`h-10 px-4 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    offerAcceptCheck.allowed
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  Accept Offer (Hire)
                </button>
              </div>
            </div>
          )}

          {/* Hired Summary */}
          {candidate.stage === 'Hired' && (
            <div className="space-y-3 text-sm">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-2">
                <p className="font-medium text-emerald-900">Hired</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-emerald-800">
                  <div>
                    Acceptance Date:{' '}
                    <span className="font-mono font-medium">
                      {candidate.acceptanceDate ?? '—'}
                    </span>
                  </div>
                  {candidate.offerDetails && (
                    <div>
                      Annual CTC:{' '}
                      <span className="font-mono font-medium">
                        {formatCurrencyINR(candidate.offerDetails.annualCTC)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              {candidate.interviewFeedback && (
                <p className="text-xs text-slate-500">
                  Interview feedback: {candidate.interviewFeedback.decision} · Rating{' '}
                  {candidate.interviewFeedback.rating}/5 ·{' '}
                  {candidate.interviewFeedback.date}
                </p>
              )}
            </div>
          )}

          {/* Rejected Summary */}
          {candidate.stage === 'Rejected' && (
            <div className="space-y-2 text-sm">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-xs text-red-800 space-y-1">
                <p className="font-medium text-red-900">Candidate Rejected</p>
                {candidate.offerDetails && (
                  <p>
                    Offer declined on {candidate.offerDetails.responseDate} (Offered CTC:{' '}
                    {formatCurrencyINR(candidate.offerDetails.annualCTC)})
                  </p>
                )}
                {candidate.interviewFeedback && (
                  <p>
                    Interview feedback: {candidate.interviewFeedback.decision} · Rating{' '}
                    {candidate.interviewFeedback.rating}/5 ·{' '}
                    {candidate.interviewFeedback.date}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
