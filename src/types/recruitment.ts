export type Role = 'Hiring Manager' | 'HR Head' | 'Recruiter';

export type NavSection = 'Dashboard' | 'Requisitions' | 'Candidates' | 'Pipeline' | 'Reports';

export type RequisitionStatus = 'Pending' | 'Open' | 'Filled';

export type CandidateSource = 'LinkedIn' | 'Naukri' | 'Referral' | 'Campus' | 'Career Site';

export type PipelineStage =
  | 'Applied'
  | 'Screening'
  | 'Interview'
  | 'Offer'
  | 'Hired'
  | 'Rejected';

export type InterviewDecision = 'Select' | 'Reject';

export type OfferDecision = 'Accept' | 'Decline';

export interface Requisition {
  id: string;
  title: string;
  department: string;
  openings: number;
  approvalDate: string;
  status: RequisitionStatus;
}

export interface InterviewFeedback {
  date: string;
  rating: number;
  decision: InterviewDecision;
}

export interface OfferDetails {
  annualCTC: number;
  status: 'Accepted' | 'Declined';
  responseDate: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  requisitionId: string;
  source: CandidateSource;
  stage: PipelineStage;
  acceptanceDate: string | null;
  interviewFeedback?: InterviewFeedback;
  offerDetails?: OfferDetails;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}
