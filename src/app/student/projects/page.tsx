"use client";

import React, { useState } from "react";
import { LayoutGrid, List, ShieldAlert, Send, MessageSquare, X, ExternalLink } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import type { ProjectTask, TaskStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Progress, StatusBadge } from "@/components/ui/misc";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

const KANBAN_COLS: TaskStatus[] = [
  "Backlog",
  "To Do",
  "In Progress",
  "Submitted",
  "Under Review",
  "Revision Required",
  "Approved",
  "Completed",
];

export default function StudentProjectsPage() {
  const { state, activeStudent, submitProjectTask, addTaskComment } = useDemoStore();
  const [projectId, setProjectId] = useState(activeStudent.projectId || "proj-sandbox-a");
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [selectedTask, setSelectedTask] = useState<ProjectTask | null>(null);
  const [subUrl, setSubUrl] = useState("");
  const [subNote, setSubNote] = useState("");
  const [commentText, setCommentText] = useState("");

  const project = state.projects.find((p) => p.id === projectId) ?? state.projects[0];
  const tasks = state.tasks.filter((t) => t.projectId === project.id);
  const liveSelected = selectedTask ? state.tasks.find((t) => t.id === selectedTask.id) ?? selectedTask : null;

  const openTask = (t: ProjectTask) => {
    setSelectedTask(t);
    setSubUrl(t.submissionUrl ?? "https://github.com/demo-student/saas-sandbox-pr/pull/12");
    setSubNote(t.submissionNote ?? "");
  };

  const handleSubmitDeliverable = () => {
    if (!liveSelected) return;
    if (!subUrl.trim()) {
      toast.error("Provide a GitHub PR or artifact URL.");
      return;
    }
    submitProjectTask(liveSelected.id, subUrl, subNote);
    toast.success(`Task ${liveSelected.key} submitted! Switch to Mentor → Reviews to approve it live.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Live Project Workspace</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Jira/Linear-style sandbox board. Click any task to submit work for Mentor review.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.projects.map((p) => (
            <Button
              key={p.id}
              size="sm"
              variant={p.id === project.id ? "primary" : "outline"}
              onClick={() => setProjectId(p.id)}
            >
              {p.name.split(" ")[0]}
            </Button>
          ))}
          <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              onClick={() => setView("kanban")}
              className={`rounded-md p-1.5 cursor-pointer ${view === "kanban" ? "bg-indigo-50 text-indigo-700" : "text-slate-500"}`}
              aria-label="Kanban view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`rounded-md p-1.5 cursor-pointer ${view === "list" ? "bg-indigo-50 text-indigo-700" : "text-slate-500"}`}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Sprint header + Sandbox warning */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{project.currentSprint}</p>
              <h2 className="text-base font-bold text-navy-900">{project.name}</h2>
              <p className="text-xs text-slate-600 mt-0.5">{project.sprintGoal}</p>
            </div>
            <Badge variant="outline" className="font-mono text-[11px]">{project.repoLabel}</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {project.epics.map((ep) => (
              <div key={ep.id} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5">
                <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                  <span className="truncate">{ep.title}</span>
                  <span>{ep.progressPct}%</span>
                </div>
                <Progress value={ep.progressPct} barClassName="bg-teal-600" />
              </div>
            ))}
          </div>
          <p className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{project.sandboxNotice}</span>
          </p>
        </CardContent>
      </Card>

      {/* Kanban or List View */}
      {view === "kanban" ? (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {KANBAN_COLS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col);
            return (
              <div key={col} className="w-64 shrink-0 rounded-xl border border-slate-200 bg-slate-100/70 p-2.5 space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-700">{col}</span>
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 border border-slate-200">
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colTasks.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-300 p-3 text-center text-[11px] text-slate-400">
                      Empty
                    </p>
                  ) : (
                    colTasks.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => openTask(t)}
                        className="w-full text-left rounded-lg border border-slate-200 bg-white p-3 shadow-xs hover:border-indigo-300 transition-colors space-y-1.5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-mono font-semibold text-indigo-600">{t.key}</span>
                          <Badge variant={t.priority === "Critical" ? "danger" : t.priority === "High" ? "warning" : "secondary"} className="text-[10px] px-1.5">
                            {t.priority}
                          </Badge>
                        </div>
                        <p className="text-xs font-semibold text-navy-900 leading-snug">{t.title}</p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1">
                          <span className="truncate">{t.assigneeName}</span>
                          <span>{t.storyPoints} pts</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600">
                <tr>
                  <th className="p-3">Key</th>
                  <th className="p-3">Task</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Assignee</th>
                  <th className="p-3">Due</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.map((t) => (
                  <tr key={t.id} onClick={() => openTask(t)} className="hover:bg-slate-50 cursor-pointer">
                    <td className="p-3 font-mono text-xs text-indigo-600">{t.key}</td>
                    <td className="p-3 font-medium text-navy-900">{t.title}</td>
                    <td className="p-3 text-xs text-slate-600">{t.type}</td>
                    <td className="p-3 text-xs text-slate-600">{t.assigneeName}</td>
                    <td className="p-3 text-xs text-slate-500">{formatDate(t.dueDate)}</td>
                    <td className="p-3"><StatusBadge status={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Task Detail & Submission Modal */}
      {liveSelected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono font-bold text-indigo-600">{liveSelected.key}</span>
                  <StatusBadge status={liveSelected.status} />
                  <Badge variant="outline">{liveSelected.type}</Badge>
                </div>
                <h3 className="text-lg font-bold text-navy-900">{liveSelected.title}</h3>
              </div>
              <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{liveSelected.description}</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 rounded-lg p-3">
              <div><strong>Assignee:</strong> {liveSelected.assigneeName}</div>
              <div><strong>Reviewer:</strong> {liveSelected.reviewerName}</div>
              <div><strong>Epic:</strong> {liveSelected.epicTitle}</div>
              <div><strong>Due:</strong> {formatDate(liveSelected.dueDate)}</div>
            </div>

            {liveSelected.reviewFeedback && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 space-y-1">
                <p className="font-bold">Mentor Review Feedback {liveSelected.reviewScore ? `(${liveSelected.reviewScore}/100)` : ""}</p>
                <p>{liveSelected.reviewFeedback}</p>
              </div>
            )}

            {/* Submission Form */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">Submit Deliverable / PR</p>
              <div className="space-y-1">
                <Label>GitHub PR / Artifact URL</Label>
                <Input value={subUrl} onChange={(e) => setSubUrl(e.target.value)} placeholder="https://github.com/..." />
              </div>
              <div className="space-y-1">
                <Label>Submission Notes</Label>
                <Textarea value={subNote} onChange={(e) => setSubNote(e.target.value)} placeholder="Summarize changes, test evidence, or screenshots..." />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm" onClick={handleSubmitDeliverable}>
                  <Send className="h-3.5 w-3.5" /> Submit for Mentor Review
                </Button>
                {liveSelected.submissionUrl && (
                  <a href={liveSelected.submissionUrl} target="_blank" rel="noreferrer">
                    <Button variant="outline" size="sm"><ExternalLink className="h-3.5 w-3.5" /> View Link</Button>
                  </a>
                )}
              </div>
            </div>

            {/* Comments */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" /> Task Discussion ({liveSelected.comments.length})
              </p>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {liveSelected.comments.map((c) => (
                  <div key={c.id} className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 text-xs">
                    <p className="font-semibold text-navy-900">{c.author} <span className="text-slate-400 font-normal">· {c.role}</span></p>
                    <p className="text-slate-600 mt-0.5">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!commentText.trim()) return;
                    addTaskComment(liveSelected.id, activeStudent.name, "Student", commentText);
                    setCommentText("");
                    toast.success("Comment posted.");
                  }}
                >
                  Post
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
