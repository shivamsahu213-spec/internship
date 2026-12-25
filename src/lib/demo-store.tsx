"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type {
  Announcement,
  CertificateRecord,
  College,
  DemoStoreState,
  Lecture,
  LedgerStatus,
  ModuleStatus,
  PartnershipInquiry,
  PlatformSettings,
  Program,
  ProjectTask,
  StudentRecord,
  SupportTicket,
  TaskStatus,
} from "@/types";
import { createInitialDemoState, DEMO_STORE_VERSION } from "@/data/seed";

const STORAGE_KEY = "synostack_campus_demo_store_v1";

interface DemoStoreContextValue {
  state: DemoStoreState;
  hydrated: boolean;
  activeStudent: StudentRecord;
  activeCollege: College;
  resetDemoData: () => void;
  setActiveStudentId: (id: string) => void;
  setActiveCollegeId: (id: string) => void;
  setActiveMentorId: (id: string) => void;
  toggleLessonComplete: (studentId: string, lessonId: string) => void;
  toggleBookmark: (studentId: string, lessonId: string) => void;
  saveLessonNote: (studentId: string, lessonId: string, note: string) => void;
  submitAssessmentResult: (input: {
    studentId: string;
    assessmentId: string;
    score: number;
    passed: boolean;
    feedback?: string;
    unlockModuleId?: string;
    nextModuleId?: string;
  }) => void;
  overrideModuleUnlock: (studentId: string, moduleId: string, reason: string, by: string) => void;
  submitProjectTask: (taskId: string, submissionUrl: string, submissionNote: string) => void;
  reviewProjectTask: (input: {
    taskId: string;
    decision: "Approved" | "Revision Required" | "Completed";
    score: number;
    feedback: string;
    reviewerName: string;
  }) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  addTaskComment: (taskId: string, author: string, role: string, text: string) => void;
  createTask: (task: Omit<ProjectTask, "id" | "comments">) => void;
  registerDemoStudent: (input: {
    name: string;
    email: string;
    phone: string;
    collegeCode: string;
    department: string;
    semester: string;
    programSlug: string;
  }) => StudentRecord;
  bulkImportStudents: (collegeId: string, rows: { name: string; email: string; department: string; rollNumber: string; programSlug: string }[]) => number;
  addLecture: (lecture: Omit<Lecture, "id" | "attendanceRecords">) => void;
  markAttendance: (lectureId: string, studentId: string, status: "Present" | "Absent" | "Excused", actor: string) => void;
  addAnnouncement: (ann: Omit<Announcement, "id" | "createdAt">) => void;
  addInquiry: (inq: Omit<PartnershipInquiry, "id" | "createdAt">) => void;
  addTicket: (tkt: Omit<SupportTicket, "id" | "createdAt" | "status">) => void;
  replyTicket: (ticketId: string, reply: string, status: SupportTicket["status"]) => void;
  updateLedgerStatus: (ledgerId: string, status: LedgerStatus, note: string, actor: string) => void;
  addCollege: (college: Omit<College, "id">) => void;
  addProgram: (program: Program) => void;
  updateProgramStatus: (programId: string, status: Program["status"]) => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  issueDemoCertificate: (studentId: string) => CertificateRecord;
  revokeCertificate: (certId: string) => void;
  markNotificationsRead: (role: "student" | "partner" | "mentor" | "admin") => void;
  updateStudentProfile: (studentId: string, patch: Partial<Pick<StudentRecord, "bio" | "githubUrl" | "linkedinUrl" | "portfolioUrl" | "phone">>) => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function makeAudit(actor: string, role: string, action: string, entity: string, details: string) {
  return {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    role,
    action,
    entity,
    details,
  };
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoStoreState>(() => createInitialDemoState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoStoreState;
        if (parsed && parsed.version === DEMO_STORE_VERSION) {
          setState(parsed);
        }
      }
    } catch {
      // Fall back to fresh seed state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }, []);

  const setActiveStudentId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeStudentId: id }));
  }, []);

  const setActiveCollegeId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeCollegeId: id }));
  }, []);

  const setActiveMentorId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeMentorId: id }));
  }, []);

  const toggleLessonComplete = useCallback((studentId: string, lessonId: string) => {
    setState((prev) => {
      const students = prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const exists = s.completedLessonIds.includes(lessonId);
        const completedLessonIds = exists
          ? s.completedLessonIds.filter((x) => x !== lessonId)
          : [...s.completedLessonIds, lessonId];
        const overallProgressPct = Math.min(100, Math.max(s.overallProgressPct, Math.min(95, completedLessonIds.length * 6 + s.completedModuleIds.length * 10)));
        return { ...s, completedLessonIds, overallProgressPct };
      });
      return { ...prev, students };
    });
  }, []);

  const toggleBookmark = useCallback((studentId: string, lessonId: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const exists = s.bookmarks.includes(lessonId);
        return {
          ...s,
          bookmarks: exists ? s.bookmarks.filter((b) => b !== lessonId) : [...s.bookmarks, lessonId],
        };
      }),
    }));
  }, []);

  const saveLessonNote = useCallback((studentId: string, lessonId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, notes: { ...s.notes, [lessonId]: note } } : s
      ),
    }));
  }, []);

  const submitAssessmentResult = useCallback(
    (input: {
      studentId: string;
      assessmentId: string;
      score: number;
      passed: boolean;
      feedback?: string;
      unlockModuleId?: string;
      nextModuleId?: string;
    }) => {
      setState((prev) => {
        const student = prev.students.find((s) => s.id === input.studentId);
        const students = prev.students.map((s) => {
          if (s.id !== input.studentId) return s;
          const prevAttempt = s.assessmentScores[input.assessmentId];
          const updatedScores = {
            ...s.assessmentScores,
            [input.assessmentId]: {
              score: Math.max(prevAttempt?.score ?? 0, input.score),
              passed: input.passed || Boolean(prevAttempt?.passed),
              attempts: (prevAttempt?.attempts ?? 0) + 1,
              completedAt: new Date().toISOString(),
              feedback: input.feedback,
            },
          };

          const moduleStatuses: Record<string, ModuleStatus> = { ...s.moduleStatuses };
          let completedModuleIds = [...s.completedModuleIds];
          let currentMonth = s.currentMonth;
          let overallProgressPct = s.overallProgressPct;

          if (input.passed && input.unlockModuleId) {
            moduleStatuses[input.unlockModuleId] = "Completed";
            if (!completedModuleIds.includes(input.unlockModuleId)) {
              completedModuleIds = [...completedModuleIds, input.unlockModuleId];
            }
          }
          if (input.passed && input.nextModuleId && (!moduleStatuses[input.nextModuleId] || moduleStatuses[input.nextModuleId] === "Locked")) {
            moduleStatuses[input.nextModuleId] = "Available";
            currentMonth = Math.min(6, Math.max(currentMonth, completedModuleIds.length + 1));
            overallProgressPct = Math.min(100, Math.round((completedModuleIds.length / 6) * 100) + 8);
          }

          const scoreValues = Object.values(updatedScores).map((x) => x.score);
          const avgScorePct = scoreValues.length
            ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
            : s.avgScorePct;

          return {
            ...s,
            assessmentScores: updatedScores,
            moduleStatuses,
            completedModuleIds,
            currentMonth,
            overallProgressPct,
            avgScorePct,
          };
        });

        const audit = makeAudit(
          student?.name ?? input.studentId,
          "student",
          input.passed ? "ASSESSMENT_PASSED" : "ASSESSMENT_ATTEMPTED",
          input.assessmentId,
          `Scored ${input.score}%. ${input.passed && input.nextModuleId ? `Auto-unlocked module ${input.nextModuleId}.` : "Remediation/retake available."}`
        );

        const notif = input.passed && input.nextModuleId
          ? [
              {
                id: `notif-${Date.now()}`,
                title: "Next Module Unlocked!",
                message: `Passed assessment with ${input.score}%. Module ${input.nextModuleId.toUpperCase()} is now available.`,
                role: "student" as const,
                read: false,
                createdAt: new Date().toISOString(),
                href: "/student/roadmap",
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          students,
          auditLogs: [audit, ...prev.auditLogs],
          notifications: notif,
        };
      });
    },
    []
  );

  const overrideModuleUnlock = useCallback((studentId: string, moduleId: string, reason: string, by: string) => {
    setState((prev) => {
      const target = prev.students.find((s) => s.id === studentId);
      return {
        ...prev,
        students: prev.students.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            moduleStatuses: { ...s.moduleStatuses, [moduleId]: "Available" },
            moduleOverrides: {
              ...s.moduleOverrides,
              [moduleId]: { reason, by, at: new Date().toISOString() },
            },
          };
        }),
        auditLogs: [
          makeAudit(by, "mentor", "PREREQUISITE_OVERRIDE", `${studentId}:${moduleId}`, `Unlocked ${moduleId} for ${target?.name ?? studentId}. Reason: ${reason}`),
          ...prev.auditLogs,
        ],
      };
    });
  }, []);

  const submitProjectTask = useCallback((taskId: string, submissionUrl: string, submissionNote: string) => {
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: "Submitted",
                submissionUrl,
                submissionNote,
                submittedAt: new Date().toISOString(),
              }
            : t
        ),
        auditLogs: [
          makeAudit(task?.assigneeName ?? "Student", "student", "TASK_SUBMITTED", task?.key ?? taskId, `Submitted deliverable for mentor review: ${submissionUrl}`),
          ...prev.auditLogs,
        ],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Task ${task?.key ?? ""} Submitted`,
            message: `${task?.assigneeName ?? "Student"} submitted "${task?.title ?? ""}" for review.`,
            role: "mentor",
            read: false,
            createdAt: new Date().toISOString(),
            href: "/mentor/reviews",
          },
          ...prev.notifications,
        ],
      };
    });
  }, []);

  const reviewProjectTask = useCallback(
    (input: { taskId: string; decision: "Approved" | "Revision Required" | "Completed"; score: number; feedback: string; reviewerName: string }) => {
      setState((prev) => {
        const task = prev.tasks.find((t) => t.id === input.taskId);
        const tasks = prev.tasks.map((t) =>
          t.id === input.taskId
            ? {
                ...t,
                status: input.decision,
                reviewScore: input.score,
                reviewFeedback: input.feedback,
              }
            : t
        );

        const students = prev.students.map((s) => {
          if (task && s.id === task.assigneeId && (input.decision === "Approved" || input.decision === "Completed")) {
            return {
              ...s,
              overallProgressPct: Math.min(100, s.overallProgressPct + 5),
              avgScorePct: Math.round((s.avgScorePct + input.score) / 2),
            };
          }
          return s;
        });

        return {
          ...prev,
          tasks,
          students,
          auditLogs: [
            makeAudit(
              input.reviewerName,
              "mentor",
              input.decision === "Revision Required" ? "TASK_REVISION_REQUESTED" : "TASK_APPROVED",
              task?.key ?? input.taskId,
              `Decision: ${input.decision} (${input.score}/100). Feedback: ${input.feedback}`
            ),
            ...prev.auditLogs,
          ],
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: `Review Posted for ${task?.key ?? "Task"}`,
              message: `${input.reviewerName} marked it "${input.decision}" (${input.score}/100).`,
              role: "student",
              read: false,
              createdAt: new Date().toISOString(),
              href: "/student/tasks",
            },
            ...prev.notifications,
          ],
        };
      });
    },
    []
  );

  const updateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
  }, []);

  const addTaskComment = useCallback((taskId: string, author: string, role: string, text: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              comments: [
                ...t.comments,
                { id: `cmt-${Date.now()}`, author, role, text, createdAt: new Date().toISOString() },
              ],
            }
          : t
      ),
    }));
  }, []);

  const createTask = useCallback((task: Omit<ProjectTask, "id" | "comments">) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `tsk-${Date.now()}`, comments: [] }, ...prev.tasks],
      auditLogs: [
        makeAudit(task.reviewerName, "mentor", "TASK_CREATED", task.key, `Created task "${task.title}"`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const registerDemoStudent = useCallback(
    (input: {
      name: string;
      email: string;
      phone: string;
      collegeCode: string;
      department: string;
      semester: string;
      programSlug: string;
    }) => {
      const college = state.colleges.find((c) => c.code.toUpperCase() === input.collegeCode.trim().toUpperCase()) ?? state.colleges[0];
      const program = state.programs.find((p) => p.slug === input.programSlug) ?? state.programs[0];
      const batch = state.batches.find((b) => b.programId === program.id) ?? state.batches[0];
      const refNum = String(state.students.length + 1).padStart(3, "0");
      const newStudent: StudentRecord = {
        id: `stu-${Date.now()}`,
        enrollmentRef: `CSC-DEMO-${college.shortName}-${refNum}`,
        name: input.name,
        email: input.email,
        phone: input.phone,
        collegeId: college.id,
        collegeName: college.name,
        department: input.department,
        semester: input.semester,
        rollNumber: `${college.shortName}26${refNum}`,
        programId: program.id,
        programSlug: program.slug,
        programTitle: program.title,
        batchId: batch.id,
        batchCode: batch.code,
        mentorId: batch.mentorId,
        mentorName: batch.mentorName,
        startDate: new Date().toISOString().slice(0, 10),
        endDate: "2027-06-25",
        currentMonth: 1,
        overallProgressPct: 8,
        attendancePct: 100,
        avgScorePct: 0,
        completedModuleIds: [],
        completedLessonIds: [],
        moduleStatuses: program.modules[0] ? { [program.modules[0].id]: "Available" } : {},
        moduleOverrides: {},
        assessmentScores: {},
        bookmarks: [],
        notes: {},
        projectId: "proj-sandbox-a",
        paymentStatus: "Pending",
        status: "Onboarding",
      };

      setState((prev) => ({
        ...prev,
        activeStudentId: newStudent.id,
        students: [newStudent, ...prev.students],
        ledger: [
          {
            id: `ldg-${Date.now()}`,
            enrollmentRef: newStudent.enrollmentRef,
            studentName: newStudent.name,
            collegeId: college.id,
            collegeName: college.name,
            programTitle: program.title,
            agreementRef: college.agreementRef,
            programFeePaise: program.feePaise,
            amountReceivedPaise: 0,
            refundAmountPaise: 0,
            companyAllocationPaise: program.companyAllocationPaise,
            institutionAllocationPaise: program.institutionAllocationPaise,
            refundStatus: "None",
            eligibilityStatus: "Pending Conditions",
            settlementStatus: "Pending",
            transactionRef: `DEMO-TXN-${Date.now().toString().slice(-6)}`,
            createdAt: new Date().toISOString(),
            notes: "Demo enrollment preview — live fee collection disabled.",
            auditHistory: [{ action: "Demo enrollment registered", actor: input.name, timestamp: new Date().toISOString() }],
          },
          ...prev.ledger,
        ],
        auditLogs: [
          makeAudit(input.name, "student", "DEMO_ENROLLMENT_CREATED", newStudent.enrollmentRef, `Registered for ${program.title} under ${college.shortName}.`),
          ...prev.auditLogs,
        ],
      }));

      return newStudent;
    },
    [state.batches, state.colleges, state.programs, state.students.length]
  );

  const bulkImportStudents = useCallback(
    (collegeId: string, rows: { name: string; email: string; department: string; rollNumber: string; programSlug: string }[]) => {
      const college = state.colleges.find((c) => c.id === collegeId) ?? state.colleges[0];
      const added: StudentRecord[] = rows.map((r, i) => {
        const program = state.programs.find((p) => p.slug === r.programSlug) ?? state.programs[0];
        const batch = state.batches.find((b) => b.programId === program.id) ?? state.batches[0];
        return {
          id: `stu-imp-${Date.now()}-${i}`,
          enrollmentRef: `CSC-IMP-${college.shortName}-${String(Date.now()).slice(-3)}${i}`,
          name: r.name,
          email: r.email,
          phone: "+91 90000 00000",
          collegeId: college.id,
          collegeName: college.name,
          department: r.department || "CSE",
          semester: "Sem 6",
          rollNumber: r.rollNumber || `${college.shortName}CSV${i + 1}`,
          programId: program.id,
          programSlug: program.slug,
          programTitle: program.title,
          batchId: batch.id,
          batchCode: batch.code,
          mentorId: batch.mentorId,
          mentorName: batch.mentorName,
          startDate: "2027-01-05",
          endDate: "2027-07-05",
          currentMonth: 1,
          overallProgressPct: 5,
          attendancePct: 100,
          avgScorePct: 0,
          completedModuleIds: [],
          completedLessonIds: [],
          moduleStatuses: {},
          moduleOverrides: {},
          assessmentScores: {},
          bookmarks: [],
          notes: {},
          projectId: "proj-sandbox-a",
          paymentStatus: "Pending",
          status: "Onboarding",
        };
      });

      setState((prev) => ({
        ...prev,
        students: [...added, ...prev.students],
        auditLogs: [
          makeAudit("College Coordinator (Demo)", "college_coordinator", "CSV_STUDENT_IMPORT", college.code, `Imported ${added.length} student records into ${college.shortName}.`),
          ...prev.auditLogs,
        ],
      }));
      return added.length;
    },
    [state.batches, state.colleges, state.programs]
  );

  const addLecture = useCallback((lecture: Omit<Lecture, "id" | "attendanceRecords">) => {
    setState((prev) => ({
      ...prev,
      lectures: [{ ...lecture, id: `lec-${Date.now()}`, attendanceRecords: {} }, ...prev.lectures],
      auditLogs: [
        makeAudit(lecture.speaker, "mentor", "LECTURE_SCHEDULED", lecture.title, `Scheduled guest lecture for ${lecture.batchCodes.join(", ")}.`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const markAttendance = useCallback((lectureId: string, studentId: string, status: "Present" | "Absent" | "Excused", actor: string) => {
    setState((prev) => ({
      ...prev,
      lectures: prev.lectures.map((l) =>
        l.id === lectureId ? { ...l, attendanceRecords: { ...l.attendanceRecords, [studentId]: status } } : l
      ),
      auditLogs: [
        makeAudit(actor, "mentor", "ATTENDANCE_UPDATED", `${lectureId}:${studentId}`, `Marked ${status} with audit trail.`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const addAnnouncement = useCallback((ann: Omit<Announcement, "id" | "createdAt">) => {
    setState((prev) => ({
      ...prev,
      announcements: [{ ...ann, id: `ann-${Date.now()}`, createdAt: new Date().toISOString() }, ...prev.announcements],
    }));
  }, []);

  const addInquiry = useCallback((inq: Omit<PartnershipInquiry, "id" | "createdAt">) => {
    setState((prev) => ({
      ...prev,
      inquiries: [{ ...inq, id: `inq-${Date.now()}`, createdAt: new Date().toISOString() }, ...prev.inquiries],
      auditLogs: [
        makeAudit(inq.contactName, "public", "PARTNERSHIP_INQUIRY", inq.collegeName, `Inquiry submitted for ~${inq.estimatedStudents} students.`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const addTicket = useCallback((tkt: Omit<SupportTicket, "id" | "createdAt" | "status">) => {
    setState((prev) => ({
      ...prev,
      tickets: [{ ...tkt, id: `tkt-${Date.now()}`, status: "Open", createdAt: new Date().toISOString() }, ...prev.tickets],
    }));
  }, []);

  const replyTicket = useCallback((ticketId: string, reply: string, status: SupportTicket["status"]) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, reply, status } : t)),
    }));
  }, []);

  const updateLedgerStatus = useCallback((ledgerId: string, status: LedgerStatus, note: string, actor: string) => {
    setState((prev) => ({
      ...prev,
      ledger: prev.ledger.map((l) =>
        l.id === ledgerId
          ? {
              ...l,
              settlementStatus: status,
              eligibilityStatus: status === "Reversed" ? "Ineligible" : status === "Pending" ? "Pending Conditions" : "Eligible",
              settlementDate: status === "Settled" ? new Date().toISOString().slice(0, 10) : l.settlementDate,
              notes: note || l.notes,
              auditHistory: [...l.auditHistory, { action: `Status updated to ${status}`, actor, timestamp: new Date().toISOString() }],
            }
          : l
      ),
      auditLogs: [
        makeAudit(actor, "super_admin", "LEDGER_STATUS_CHANGED", ledgerId, `Changed settlement status to ${status}. ${note}`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const addCollege = useCallback((college: Omit<College, "id">) => {
    setState((prev) => ({
      ...prev,
      colleges: [{ ...college, id: `col-${Date.now()}` }, ...prev.colleges],
      auditLogs: [
        makeAudit("Super Admin (Demo)", "super_admin", "COLLEGE_CREATED", college.code, `Added partner institution ${college.name}.`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const addProgram = useCallback((program: Program) => {
    setState((prev) => ({
      ...prev,
      programs: [program, ...prev.programs],
      auditLogs: [
        makeAudit("Super Admin (Demo)", "super_admin", "PROGRAM_CREATED", program.slug, `Added program ${program.title}.`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const updateProgramStatus = useCallback((programId: string, status: Program["status"]) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === programId ? { ...p, status } : p)),
      auditLogs: [
        makeAudit("Super Admin (Demo)", "super_admin", "PROGRAM_STATUS_UPDATED", programId, `Set status to ${status}.`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<PlatformSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      auditLogs: [
        makeAudit("Super Admin (Demo)", "super_admin", "SETTINGS_UPDATED", "platform_settings", `Updated fields: ${Object.keys(patch).join(", ")}`),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const issueDemoCertificate = useCallback(
    (studentId: string): CertificateRecord => {
      const s = state.students.find((x) => x.id === studentId) ?? state.students[0];
      const existing = state.certificates.find((c) => c.studentId === s.id && c.status === "Valid");
      if (existing) return existing;
      const code = `CSC-DEMO-2026-${String(state.certificates.length + 1).padStart(4, "0")}`;
      const cert: CertificateRecord = {
        id: `cert-${Date.now()}`,
        certificateCode: code,
        studentId: s.id,
        studentName: s.name,
        collegeName: s.collegeName,
        programTitle: s.programTitle,
        durationText: "6 Months (Demo Preview)",
        completionDate: new Date().toISOString().slice(0, 10),
        issuedAt: new Date().toISOString(),
        signatoryName: "Director of Learning (Demo)",
        signatoryTitle: "SynoStack Campus Academic Board",
        skillsCovered: state.programs.find((p) => p.id === s.programId)?.skillsAcquired ?? ["Industry Fundamentals"],
        finalScorePct: s.avgScorePct || 85,
        attendancePct: s.attendancePct || 90,
        projectTitle: state.projects.find((p) => p.id === s.projectId)?.name ?? "Partner SaaS Sandbox",
        status: "Valid",
        isDemo: true,
      };
      setState((prev) => ({
        ...prev,
        certificates: [cert, ...prev.certificates],
        students: prev.students.map((st) => (st.id === s.id ? { ...st, certificateId: code } : st)),
        auditLogs: [
          makeAudit("Super Admin (Demo)", "super_admin", "CERTIFICATE_ISSUED_DEMO", code, `Issued watermarked sample certificate for ${s.name}.`),
          ...prev.auditLogs,
        ],
      }));
      return cert;
    },
    [state.certificates, state.programs, state.projects, state.students]
  );

  const revokeCertificate = useCallback((certId: string) => {
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.map((c) => (c.id === certId ? { ...c, status: "Revoked" } : c)),
      auditLogs: [
        makeAudit("Super Admin (Demo)", "super_admin", "CERTIFICATE_REVOKED", certId, "Revoked certificate in verification registry."),
        ...prev.auditLogs,
      ],
    }));
  }, []);

  const markNotificationsRead = useCallback((role: "student" | "partner" | "mentor" | "admin") => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }));
  }, []);

  const updateStudentProfile = useCallback(
    (studentId: string, patch: Partial<Pick<StudentRecord, "bio" | "githubUrl" | "linkedinUrl" | "portfolioUrl" | "phone">>) => {
      setState((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
      }));
    },
    []
  );

  const activeStudent = state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0];
  const activeCollege = state.colleges.find((c) => c.id === state.activeCollegeId) ?? state.colleges[0];

  return (
    <DemoStoreContext.Provider
      value={{
        state,
        hydrated,
        activeStudent,
        activeCollege,
        resetDemoData,
        setActiveStudentId,
        setActiveCollegeId,
        setActiveMentorId,
        toggleLessonComplete,
        toggleBookmark,
        saveLessonNote,
        submitAssessmentResult,
        overrideModuleUnlock,
        submitProjectTask,
        reviewProjectTask,
        updateTaskStatus,
        addTaskComment,
        createTask,
        registerDemoStudent,
        bulkImportStudents,
        addLecture,
        markAttendance,
        addAnnouncement,
        addInquiry,
        addTicket,
        replyTicket,
        updateLedgerStatus,
        addCollege,
        addProgram,
        updateProgramStatus,
        updateSettings,
        issueDemoCertificate,
        revokeCertificate,
        markNotificationsRead,
        updateStudentProfile,
      }}
    >
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used inside DemoStoreProvider");
  }
  return ctx;
}
