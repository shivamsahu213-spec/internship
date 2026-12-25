export type AccountStatus = "Invited" | "Active" | "Suspended" | "Disabled";
export type ApplicationStatus = "Draft" | "Submitted" | "Under Review" | "Approved" | "Rejected" | "Withdrawn";
export type PaymentStatus = "Pending" | "Partially Paid" | "Paid" | "Waived" | "Refunded" | "Partially Refunded";
export type EnrollmentStatus = "Pending Activation" | "Active" | "On Hold" | "Completed" | "Cancelled" | "Withdrawn";
export type AcademicProgressStatus = "Not Started" | "In Progress" | "Under Review" | "Completed";

export interface DbProgram {
  id: string;
  slug: string;
  title: string;
  category: string;
  is_technical: boolean;
  short_description: string;
  description: string;
  eligibility: string;
  prerequisites: string[];
  duration_months: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  tech_stack: string[];
  learning_objectives: string[];
  skills_acquired: string[];
  mentor_requirements: string | null;
  completion_criteria: string[];
  fee_paise: number;
  company_allocation_paise: number;
  institution_allocation_paise: number;
  status: "Draft" | "Under Review" | "Coming Soon" | "Enrollment Open" | "Active" | "Archived";
}

export interface DbCollege {
  id: string;
  name: string;
  short_name: string;
  code: string;
  city: string;
  state: string;
  status: string;
  approved_allocation_paise: number;
  registration_link_active: boolean;
}

export interface DbBatch {
  id: string;
  code: string;
  program_id: string;
  college_id: string | null;
  mentor_id: string | null;
  start_date: string;
  end_date: string;
  capacity: number;
  current_month: number;
  status: "Upcoming" | "Active" | "Completed" | "Archived";
}

export interface DbEnrollment {
  id: string;
  enrollment_ref: string;
  student_id: string;
  college_id: string | null;
  program_id: string;
  batch_id: string | null;
  mentor_id: string | null;
  fee_paise: number;
  enrollment_status: EnrollmentStatus;
  payment_status: PaymentStatus;
  academic_progress_status: AcademicProgressStatus;
  overall_progress_pct: number;
  attendance_pct: number;
  avg_score_pct: number;
}
