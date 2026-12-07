import { useMemo, useState } from 'react';
import { AlertCircle, Plus, Search, X } from 'lucide-react';
import {
  ActionResult,
  Candidate,
  CandidateSource,
  InterviewFeedback,
  OfferDecision,
  PipelineStage,
  Requisition,
} from '../types/recruitment';
import {
  ALL_STAGES,
  CANDIDATE_SOURCES,
  getNextCandidateId,
} from '../utils/recruitmentLogic';
import { CandidateActionModal } from './CandidateActionModal';
import { StageLabel } from './StatusTag';

interface CandidatesViewProps {
  requisitions: Requisition[];
  candidates: Candidate[];
  onAddCandidate: (input: {
    name: string;
    email: string;
    source: CandidateSource;
    requisitionId: string;
  }) => ActionResult;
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

export function CandidatesView({
  requisitions,
  candidates,
  onAddCandidate,
  onAdvanceCandidate,
  onRejectCandidate,
  onSaveInterviewFeedback,
  onRespondToOffer,
}: CandidatesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [reqFilter, setReqFilter] = useState<string>('All');
  const [stageFilter, setStageFilter] = useState<'All' | PipelineStage>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | CandidateSource>('All');

  const [addOpen, setAddOpen] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);

  const openRequisitions = useMemo(
    () => requisitions.filter((r) => r.status === 'Open'),
    [requisitions]
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState<CandidateSource>('LinkedIn');
  const [requisitionId, setRequisitionId] = useState<string>(
    openRequisitions[0]?.id ?? ''
  );
  const [formError, setFormError] = useState<string | null>(null);

  const reqMap = useMemo(
    () => new Map(requisitions.map((r) => [r.id, r])),
    [requisitions]
  );

  const nextId = useMemo(() => getNextCandidateId(candidates), [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return candidates.filter((cand) => {
      if (reqFilter !== 'All' && cand.requisitionId !== reqFilter) return false;
      if (stageFilter !== 'All' && cand.stage !== stageFilter) return false;
      if (sourceFilter !== 'All' && cand.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        cand.id.toLowerCase().includes(q) ||
        cand.name.toLowerCase().includes(q) ||
        cand.email.toLowerCase().includes(q)
      );
    });
  }, [candidates, searchQuery, reqFilter, stageFilter, sourceFilter]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  );

  function openAddModal() {
    setFormError(null);
    setRequisitionId(openRequisitions[0]?.id ?? requisitions[0]?.id ?? '');
    setAddOpen(true);
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const result = onAddCandidate({
      name,
      email,
      source,
      requisitionId,
    });
    if (!result.ok) {
      setFormError(result.error ?? 'Could not add candidate.');
      return;
    }
    setName('');
    setEmail('');
    setSource('LinkedIn');
    setAddOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Candidates
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Add applicants to Open requisitions. Duplicate emails on the same requisition
            are blocked.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="h-10 px-4 inline-flex items-center gap-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Candidate</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID, name, or email"
            className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <select
          aria-label="Filter by requisition"
          value={reqFilter}
          onChange={(e) => setReqFilter(e.target.value)}
          className="h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="All">All Requisitions</option>
          {requisitions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.id} · {r.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by stage"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as 'All' | PipelineStage)}
          className="h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="All">All Stages</option>
          {ALL_STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as 'All' | CandidateSource)}
          className="h-9 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
        >
          <option value="All">All Sources</option>
          {CANDIDATE_SOURCES.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                <th className="py-3 px-5">ID</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Requisition</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Acceptance Date</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 px-5 text-center text-sm text-slate-500">
                    No candidates match your current filters.
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((cand) => {
                  const req = reqMap.get(cand.requisitionId);
                  return (
                    <tr key={cand.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                        {cand.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{cand.name}</div>
                        <div className="text-xs text-slate-500">{cand.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono text-xs text-slate-700">
                          {cand.requisitionId}
                        </span>
                        {req && (
                          <span className="text-xs text-slate-500"> · {req.title}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{cand.source}</td>
                      <td className="py-3 px-4">
                        <StageLabel stage={cand.stage} />
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                        {cand.acceptanceDate ?? '—'}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedCandidateId(cand.id)}
                          className="h-8 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Candidate Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-candidate-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3
                  id="add-candidate-title"
                  className="font-display text-lg font-semibold text-slate-900"
                >
                  Add Candidate
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Assigned ID: <span className="font-mono font-medium">{nextId}</span> ·
                  Initial stage: Applied
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {openRequisitions.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 text-xs text-amber-800">
                  No Open requisitions are currently available. Approve a Pending
                  requisition as HR Head first.
                </div>
              )}

              <div>
                <label
                  htmlFor="cand-name"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="cand-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kabir Malhotra"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="cand-email"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="cand-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. kabir.malhotra@example.com"
                  className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cand-source"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Source
                  </label>
                  <select
                    id="cand-source"
                    value={source}
                    onChange={(e) => setSource(e.target.value as CandidateSource)}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  >
                    {CANDIDATE_SOURCES.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cand-req"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Requisition (Open only)
                  </label>
                  <select
                    id="cand-req"
                    value={requisitionId}
                    onChange={(e) => setRequisitionId(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  >
                    {requisitions.map((r) => (
                      <option
                        key={r.id}
                        value={r.id}
                        disabled={r.status !== 'Open'}
                      >
                        {r.id} · {r.title} ({r.status})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Add Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
