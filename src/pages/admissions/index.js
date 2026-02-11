// Re-export all admissions module pages
export { Admissions } from './pipeline';
export { QuizManagement, QuizzesDataset } from './tests';
export { InterviewSlots, InterviewSlotsDataset } from './interviews';
export { Enrollments, EnrollmentsDataset } from './enrollments';
export { Templates, TemplatesDataset } from './templates';
export { CandidateSignup, CandidatePortal } from './candidates';

// Re-export pipeline components for convenience
export * from './pipeline/components';
