export type AppMode = "demo" | "production";

export type UserRole =
  | "student"
  | "college_principal"
  | "college_coordinator"
  | "mentor"
  | "project_manager"
  | "super_admin";

export type ProgramStatus =
  | "Draft"
  | "Coming Soon"
  | "Enrollment Open"
  | "Active"
  | "Archived";

export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type ModuleStatus =
  | "Locked"
  | "Available"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Passed"
  | "Revision Required"
  | "Completed";

export type TaskStatus =
  | "Backlog"
  | "To Do"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Revision Required"
  | "Approved"
  | "Completed";

export type TaskType = "Feature" | "Bug" | "Test Case" | "Research" | "Documentation" | "Design" | "Marketing";
export type PriorityLevel = "Low" | "Medium" | "High" | "Critical";

export type LedgerStatus =
  | "Pending"
  | "Eligible"
  | "Approved"
  | "Settled"
  | "Reversed"
  | "Disputed";

export type AssessmentType =
  | "mcq"
  | "multi_select"
  | "short_answer"
  | "coding"
  | "sql"
  | "debugging"
  | "file_submission"
  | "github_submission"
  | "project_submission"
  | "case_study"
  | "marketing"
  | "presentation";

export interface College {
  id: string;
  name: string;
  shortName: string;
  code: string;
  city: string;
  state: string;
  principalName: string;
  principalEmail: string;
  coordinatorName: string;
  coordinatorEmail: string;
  partnershipStatus: "Active" | "MOU Signed" | "Onboarding" | "Pending Review";
  agreementRef: string;
  agreementValidUntil: string;
  institutionAllocationPaise: number;
  departments: string[];
  website?: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: "video" | "article" | "markdown" | "pdf" | "external";
  durationMinutes: number;
  summary: string;
  content: string;
  resourceUrl?: string;
  completed?: boolean;
}

export interface PrerequisiteRule {
  previousModuleId?: string;
  minAssessmentScore?: number;
  requiresAssignmentSubmission?: boolean;
  requiresMentorApproval?: boolean;
  minAttendancePct?: number;
  releaseDate?: string;
}

export interface CurriculumModule {
  id: string;
  monthNumber: number;
  monthTitle: string;
  order: number;
  title: string;
  description: string;
  estimatedHours: number;
  lessons: Lesson[];
  assignmentTitle?: string;
  assessmentId?: string;
  prerequisites: PrerequisiteRule;
  active: boolean;
}

export interface Program {
  id: string;
  slug: string;
  title: string;
  category:
    | "AI & Data"
    | "Software Engineering"
    | "Cloud & Security"
    | "Quality & Enterprise"
    | "Design & Business";
  isTechnical: boolean;
  shortDescription: string;
  description: string;
  eligibility: string;
  prerequisites: string[];
  durationMonths: number;
  difficulty: DifficultyLevel;
  techStack: string[];
  learningObjectives: string[];
  skillsAcquired: string[];
  mentorRequirements: string;
  completionCriteria: string[];
  feePaise: number;
  companyAllocationPaise: number;
  institutionAllocationPaise: number;
  batchAvailability: string;
  status: ProgramStatus;
  hasDetailedCurriculum: boolean;
  months: {
    monthNumber: number;
    title: string;
    theme: string;
    outcomes: string[];
  }[];
  modules: CurriculumModule[];
}

export interface Batch {
  id: string;
  code: string;
  programId: string;
  programTitle: string;
  collegeId?: string;
  collegeName: string;
  mentorId: string;
  mentorName: string;
  startDate: string;
  endDate: string;
  studentCount: number;
  capacity: number;
  status: "Upcoming" | "Active" | "Completed";
  currentMonth: number;
}

export interface Mentor {
  id: string;
  name: string;
  email: string;
  title: string;
  specialization: string[];
  experienceYears: number;
  bio: string;
  assignedBatchIds: string[];
  assignedProjectIds: string[];
  activeReviewsCount: number;
  status: "Active" | "On Leave";
}

export interface StudentRecord {
  id: string;
  enrollmentRef: string;
  name: string;
  email: string;
  phone: string;
  collegeId: string;
  collegeName: string;
  department: string;
  semester: string;
  rollNumber: string;
  programId: string;
  programSlug: string;
  programTitle: string;
  batchId: string;
  batchCode: string;
  mentorId: string;
  mentorName: string;
  startDate: string;
  endDate: string;
  currentMonth: number;
  overallProgressPct: number;
  attendancePct: number;
  avgScorePct: number;
  completedModuleIds: string[];
  completedLessonIds: string[];
  moduleStatuses: Record<string, ModuleStatus>;
  moduleOverrides: Record<string, { reason: string; by: string; at: string }>;
  assessmentScores: Record<string, { score: number; passed: boolean; attempts: number; completedAt: string; feedback?: string }>;
  bookmarks: string[];
  notes: Record<string, string>;
  projectId: string;
  paymentStatus: "Demo Paid" | "Pending" | "Partial" | "Refunded";
  status: "Active" | "At Risk" | "Completed" | "Onboarding";
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  bio?: string;
  certificateId?: string;
  interventionFlag?: string;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  type: "mcq" | "multi_select" | "short_answer";
  options?: string[];
  correctIndices?: number[];
  sampleAnswer?: string;
  points: number;
  explanation: string;
}

export interface Assessment {
  id: string;
  roundNumber: number;
  roundName: string;
  programSlug: string;
  moduleId?: string;
  title: string;
  description: string;
  type: AssessmentType;
  passScorePct: number;
  timeLimitMinutes: number;
  maxAttempts: number;
  isTechnical: boolean;
  deadline: string;
  questions: AssessmentQuestion[];
  codingPrompt?: {
    title: string;
    language: string;
    statement: string;
    starterCode: string;
    sampleInput: string;
    sampleOutput: string;
    rubric: string[];
  };
  rubric?: string[];
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  category: string;
  clientContext: string;
  description: string;
  sandboxNotice: string;
  techStack: string[];
  projectManager: string;
  mentorIds: string[];
  currentSprint: string;
  sprintGoal: string;
  sprintEndDate: string;
  epics: { id: string; title: string; progressPct: number }[];
  repoLabel: string;
  docsSummary: string[];
  status: "Active" | "Upcoming" | "Completed";
}

export interface ProjectTask {
  id: string;
  key: string;
  projectId: string;
  sprint: string;
  epicTitle: string;
  title: string;
  description: string;
  type: TaskType;
  priority: PriorityLevel;
  status: TaskStatus;
  assigneeId: string;
  assigneeName: string;
  reviewerId: string;
  reviewerName: string;
  dueDate: string;
  storyPoints: number;
  submissionUrl?: string;
  submissionNote?: string;
  submittedAt?: string;
  reviewFeedback?: string;
  reviewScore?: number;
  comments: { id: string; author: string; role: string; text: string; createdAt: string }[];
  isDemoAction?: boolean;
}

export interface Lecture {
  id: string;
  title: string;
  description: string;
  speaker: string;
  speakerOrg: string;
  scheduledAt: string;
  durationMinutes: number;
  programSlugs: string[];
  batchCodes: string[];
  meetingUrl: string;
  recordingUrl?: string;
  resourceLabel?: string;
  attendanceRecords: Record<string, "Present" | "Absent" | "Excused">;
  feedbackAvg?: number;
  status: "Scheduled" | "Completed" | "Cancelled";
}

export interface LedgerEntry {
  id: string;
  enrollmentRef: string;
  studentName: string;
  collegeId: string;
  collegeName: string;
  programTitle: string;
  agreementRef: string;
  programFeePaise: number;
  amountReceivedPaise: number;
  refundAmountPaise: number;
  companyAllocationPaise: number;
  institutionAllocationPaise: number;
  refundStatus: "None" | "Partial" | "Full" | "Requested";
  eligibilityStatus: "Pending Conditions" | "Eligible" | "Ineligible";
  settlementStatus: LedgerStatus;
  settlementDate?: string;
  transactionRef: string;
  createdAt: string;
  notes: string;
  auditHistory: { action: string; actor: string; timestamp: string }[];
}

export interface CertificateRecord {
  id: string;
  certificateCode: string;
  studentId: string;
  studentName: string;
  collegeName: string;
  programTitle: string;
  durationText: string;
  completionDate: string;
  issuedAt: string;
  signatoryName: string;
  signatoryTitle: string;
  skillsCovered: string[];
  finalScorePct: number;
  attendancePct: number;
  projectTitle: string;
  status: "Valid" | "Revoked" | "Pending Review";
  isDemo: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: "All" | "Students" | "Colleges" | "Mentors";
  collegeId?: string;
  author: string;
  createdAt: string;
  priority: "Normal" | "Important";
}

export interface SupportTicket {
  id: string;
  studentId: string;
  studentName: string;
  collegeName: string;
  subject: string;
  category: "Technical" | "Curriculum" | "Attendance" | "Certificate" | "General";
  status: "Open" | "In Review" | "Resolved";
  priority: "Low" | "Medium" | "High";
  message: string;
  reply?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  details: string;
}

export interface PartnershipInquiry {
  id: string;
  collegeName: string;
  contactName: string;
  designation: string;
  email: string;
  phone: string;
  city: string;
  estimatedStudents: string;
  preferredPrograms: string;
  message: string;
  createdAt: string;
}

export interface PlatformSettings {
  brandName: string;
  tagline: string;
  defaultFeePaise: number;
  companyAllocationPaise: number;
  institutionAllocationPaise: number;
  defaultDurationMonths: number;
  minAttendanceForCertificate: number;
  minAvgScoreForCertificate: number;
  paymentsEnabled: boolean;
  aiAssistantEnabled: boolean;
  judge0Enabled: boolean;
  demoModeLabel: string;
  maintenanceBanner: string;
}

export interface FeedbackEntry {
  id: string;
  studentId: string;
  studentName: string;
  mentorName: string;
  context: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DemoNotification {
  id: string;
  title: string;
  message: string;
  role: "student" | "partner" | "mentor" | "admin";
  read: boolean;
  createdAt: string;
  href?: string;
}

export interface DemoStoreState {
  version: number;
  activeStudentId: string;
  activeCollegeId: string;
  activeMentorId: string;
  colleges: College[];
  programs: Program[];
  batches: Batch[];
  mentors: Mentor[];
  students: StudentRecord[];
  assessments: Assessment[];
  projects: Project[];
  tasks: ProjectTask[];
  lectures: Lecture[];
  ledger: LedgerEntry[];
  certificates: CertificateRecord[];
  announcements: Announcement[];
  tickets: SupportTicket[];
  auditLogs: AuditLog[];
  inquiries: PartnershipInquiry[];
  feedbacks: FeedbackEntry[];
  notifications: DemoNotification[];
  settings: PlatformSettings;
}
