// Re-export all admissions module pages
export { Admissions, CampaignForm } from './pipeline';
export { QuizzesDataset, QuizForm, QuestionForm } from './tests';
export { InterviewSlotsDataset, InterviewSlotForm, InterviewSlotDetail } from './interviews';
export { EnrollmentsDataset, EnrollmentDetail } from './enrollments';
export { CandidateSignup, CandidateProfile } from './candidates';
export { default as CampaignDetail } from './campaigns/CampaignDetail';
export { default as CampaignsDataset } from './campaigns/CampaignsDataset';

// Re-export pipeline components for convenience
export * from './pipeline/components';

export { default as AdmissionsDashboard } from './AdmissionsDashboard';
