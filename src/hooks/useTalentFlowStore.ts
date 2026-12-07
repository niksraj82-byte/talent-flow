import { useCallback, useEffect, useState } from 'react';
import { createSampleState } from '../data/sampleData';
import {
  ActionResult,
  Candidate,
  CandidateSource,
  InterviewFeedback,
  OfferDecision,
  Requisition,
  Role,
} from '../types/recruitment';
import {
  canAcceptCandidateOffer,
  canMoveForwardFromStage,
  getHiredCountForRequisition,
  getNextCandidateId,
  getNextRequisitionId,
} from '../utils/recruitmentLogic';

const STORAGE_KEY = 'talentflow_simulation_v1';

interface StoredPayload {
  role: Role;
  requisitions: Requisition[];
  candidates: Candidate[];
}

function loadInitialPayload(): StoredPayload {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPayload>;
      if (
        Array.isArray(parsed.requisitions) &&
        Array.isArray(parsed.candidates) &&
        parsed.requisitions.length > 0
      ) {
        const validRole: Role =
          parsed.role === 'Hiring Manager' ||
          parsed.role === 'HR Head' ||
          parsed.role === 'Recruiter'
            ? parsed.role
            : 'Recruiter';
        return {
          role: validRole,
          requisitions: parsed.requisitions,
          candidates: parsed.candidates,
        };
      }
    }
  } catch {
    // Fallback to clean sample data if localStorage is unavailable or malformed
  }

  const sample = createSampleState();
  return {
    role: 'Recruiter',
    requisitions: sample.requisitions,
    candidates: sample.candidates,
  };
}

export function useTalentFlowStore() {
  const [state, setState] = useState<StoredPayload>(loadInitialPayload);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [state]);

  const setRole = useCallback((role: Role) => {
    setState((prev) => ({ ...prev, role }));
  }, []);

  const resetSampleData = useCallback(() => {
    const sample = createSampleState();
    setState((prev) => ({
      role: prev.role,
      requisitions: sample.requisitions,
      candidates: sample.candidates,
    }));
  }, []);

  const createRequisition = useCallback(
    (input: {
      title: string;
      department: string;
      openings: number;
      approvalDate: string;
    }): ActionResult => {
      const title = input.title.trim();
      const department = input.department.trim();
      if (!title) {
        return { ok: false, error: 'Job title is required.' };
      }
      if (!department) {
        return { ok: false, error: 'Department is required.' };
      }
      if (!Number.isInteger(input.openings) || input.openings < 1) {
        return { ok: false, error: 'Openings must be a whole number of at least 1.' };
      }
      if (!input.approvalDate) {
        return { ok: false, error: 'Approval date is required.' };
      }

      setState((prev) => {
        const newReq: Requisition = {
          id: getNextRequisitionId(prev.requisitions),
          title,
          department,
          openings: input.openings,
          approvalDate: input.approvalDate,
          status: 'Pending',
        };
        return {
          ...prev,
          requisitions: [...prev.requisitions, newReq],
        };
      });

      return { ok: true };
    },
    []
  );

  const approveRequisition = useCallback(
    (requisitionId: string): ActionResult => {
      if (state.role !== 'HR Head') {
        return {
          ok: false,
          error: 'Only the HR Head role can approve pending requisitions.',
        };
      }

      const target = state.requisitions.find((r) => r.id === requisitionId);
      if (!target) {
        return { ok: false, error: 'Requisition not found.' };
      }
      if (target.status !== 'Pending') {
        return { ok: false, error: `Requisition ${requisitionId} is already ${target.status}.` };
      }

      setState((prev) => ({
        ...prev,
        requisitions: prev.requisitions.map((r) =>
          r.id === requisitionId ? { ...r, status: 'Open' } : r
        ),
      }));

      return { ok: true };
    },
    [state.role, state.requisitions]
  );

  const addCandidate = useCallback(
    (input: {
      name: string;
      email: string;
      source: CandidateSource;
      requisitionId: string;
    }): ActionResult => {
      const name = input.name.trim();
      const email = input.email.trim();
      if (!name) {
        return { ok: false, error: 'Candidate name is required.' };
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Enter a valid email address.' };
      }

      const requisition = state.requisitions.find((r) => r.id === input.requisitionId);
      if (!requisition) {
        return { ok: false, error: 'Select a valid requisition.' };
      }
      if (requisition.status !== 'Open') {
        return {
          ok: false,
          error: `Only Open requisitions accept applications. ${requisition.id} is currently ${requisition.status}.`,
        };
      }

      const normalizedEmail = email.toLowerCase();
      const duplicate = state.candidates.find(
        (c) =>
          c.requisitionId === input.requisitionId &&
          c.email.trim().toLowerCase() === normalizedEmail
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Duplicate application blocked: ${email} is already registered on ${input.requisitionId} (${duplicate.id}).`,
        };
      }

      setState((prev) => {
        const newCand: Candidate = {
          id: getNextCandidateId(prev.candidates),
          name,
          email,
          requisitionId: input.requisitionId,
          source: input.source,
          stage: 'Applied',
          acceptanceDate: null,
        };
        return {
          ...prev,
          candidates: [...prev.candidates, newCand],
        };
      });

      return { ok: true };
    },
    [state.requisitions, state.candidates]
  );

  const advanceCandidate = useCallback(
    (candidateId: string): ActionResult => {
      const candidate = state.candidates.find((c) => c.id === candidateId);
      if (!candidate) {
        return { ok: false, error: 'Candidate not found.' };
      }

      const check = canMoveForwardFromStage(candidate);
      if (!check.allowed || !check.nextStage) {
        return { ok: false, error: check.reason ?? 'Cannot advance candidate stage.' };
      }

      const nextStage = check.nextStage;
      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === candidateId ? { ...c, stage: nextStage } : c
        ),
      }));

      return { ok: true };
    },
    [state.candidates]
  );

  const rejectCandidate = useCallback(
    (candidateId: string): ActionResult => {
      const candidate = state.candidates.find((c) => c.id === candidateId);
      if (!candidate) {
        return { ok: false, error: 'Candidate not found.' };
      }
      if (candidate.stage === 'Hired') {
        return { ok: false, error: 'Cannot reject a candidate who is already Hired.' };
      }
      if (candidate.stage === 'Rejected') {
        return { ok: false, error: 'Candidate is already Rejected.' };
      }

      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === candidateId ? { ...c, stage: 'Rejected' } : c
        ),
      }));

      return { ok: true };
    },
    [state.candidates]
  );

  const saveInterviewFeedback = useCallback(
    (candidateId: string, feedback: InterviewFeedback): ActionResult => {
      const candidate = state.candidates.find((c) => c.id === candidateId);
      if (!candidate) {
        return { ok: false, error: 'Candidate not found.' };
      }
      if (candidate.stage !== 'Interview') {
        return {
          ok: false,
          error: 'Interview feedback can only be recorded while the candidate is in the Interview stage.',
        };
      }
      if (!feedback.date) {
        return { ok: false, error: 'Interview date is required.' };
      }
      if (feedback.rating < 1 || feedback.rating > 5) {
        return { ok: false, error: 'Rating must be between 1 and 5.' };
      }

      setState((prev) => ({
        ...prev,
        candidates: prev.candidates.map((c) =>
          c.id === candidateId ? { ...c, interviewFeedback: { ...feedback } } : c
        ),
      }));

      return { ok: true };
    },
    [state.candidates]
  );

  const respondToOffer = useCallback(
    (
      candidateId: string,
      input: { annualCTC: number; decision: OfferDecision; responseDate: string }
    ): ActionResult => {
      const candidate = state.candidates.find((c) => c.id === candidateId);
      if (!candidate) {
        return { ok: false, error: 'Candidate not found.' };
      }
      if (candidate.stage !== 'Offer') {
        return { ok: false, error: 'Offer actions are only available for candidates in the Offer stage.' };
      }
      if (!Number.isFinite(input.annualCTC) || input.annualCTC <= 0) {
        return { ok: false, error: 'Annual CTC must be a positive amount.' };
      }
      if (!input.responseDate) {
        return { ok: false, error: 'Response date is required.' };
      }

      const requisition = state.requisitions.find((r) => r.id === candidate.requisitionId);

      if (input.decision === 'Accept') {
        const check = canAcceptCandidateOffer(candidate, requisition, state.candidates);
        if (!check.allowed) {
          return { ok: false, error: check.reason };
        }
      }

      setState((prev) => {
        const updatedCandidates = prev.candidates.map((c) => {
          if (c.id !== candidateId) return c;
          if (input.decision === 'Accept') {
            return {
              ...c,
              stage: 'Hired' as const,
              acceptanceDate: input.responseDate,
              offerDetails: {
                annualCTC: input.annualCTC,
                status: 'Accepted' as const,
                responseDate: input.responseDate,
              },
            };
          }
          return {
            ...c,
            stage: 'Rejected' as const,
            acceptanceDate: null,
            offerDetails: {
              annualCTC: input.annualCTC,
              status: 'Declined' as const,
              responseDate: input.responseDate,
            },
          };
        });

        const updatedRequisitions = prev.requisitions.map((r) => {
          if (r.id !== candidate.requisitionId) return r;
          const hiredNow = getHiredCountForRequisition(updatedCandidates, r.id);
          if (hiredNow >= r.openings) {
            return { ...r, status: 'Filled' as const };
          }
          return r;
        });

        return {
          ...prev,
          candidates: updatedCandidates,
          requisitions: updatedRequisitions,
        };
      });

      return { ok: true };
    },
    [state.candidates, state.requisitions]
  );

  return {
    role: state.role,
    requisitions: state.requisitions,
    candidates: state.candidates,
    setRole,
    resetSampleData,
    createRequisition,
    approveRequisition,
    addCandidate,
    advanceCandidate,
    rejectCandidate,
    saveInterviewFeedback,
    respondToOffer,
  };
}
