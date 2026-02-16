// Re-export all admissions module pages
export { Admissions, CampaignForm } from './pipeline';
export { QuizzesDataset, QuizForm, QuestionForm } from './tests';
export { InterviewSlotsDataset, InterviewSlotForm } from './interviews';
export { EnrollmentsDataset, EnrollmentDetail } from './enrollments';
export { TemplatesDataset, TemplateForm } from './templates';
export { CandidateSignup, CandidatePortal, CandidateProfile } from './candidates';

// Re-export pipeline components for convenience
export * from './pipeline/components';
