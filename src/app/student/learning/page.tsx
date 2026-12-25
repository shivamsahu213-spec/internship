"use client";

import React, { useState } from "react";
import { Bookmark, CheckCircle2, FileText, PlayCircle, ExternalLink, Lock } from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { toast } from "sonner";

export default function StudentLearningPage() {
  const { state, activeStudent, toggleLessonComplete, toggleBookmark, saveLessonNote } = useDemoStore();
  const program = state.programs.find((p) => p.id === activeStudent.programId) ?? state.programs[0];
  const modules = program.modules;

  const firstLesson = modules[1]?.lessons[0] ?? modules[0]?.lessons[0];
  const [selectedLessonId, setSelectedLessonId] = useState(firstLesson?.id ?? "");
  const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title, monthNumber: m.monthNumber })));
  const activeLesson = allLessons.find((l) => l.id === selectedLessonId) ?? allLessons[0];
  const [noteDraft, setNoteDraft] = useState(activeStudent.notes[activeLesson?.id ?? ""] ?? "");

  const handleSelect = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setNoteDraft(activeStudent.notes[lessonId] ?? "");
  };

  if (!activeLesson) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-slate-500">
          Detailed lessons for this program are Coming Soon.
        </CardContent>
      </Card>
    );
  }

  const isCompleted = activeStudent.completedLessonIds.includes(activeLesson.id);
  const isBookmarked = activeStudent.bookmarks.includes(activeLesson.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Learning Management System (LMS)</h1>
        <p className="text-sm text-slate-600 mt-1">{program.title} · External resource links, notes & completion tracking.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Curriculum Sidebar */}
        <div className="lg:col-span-4 space-y-3">
          {modules.map((mod) => {
            const status = activeStudent.moduleStatuses[mod.id] ?? "Locked";
            const locked = status === "Locked";
            return (
              <Card key={mod.id} className={locked ? "opacity-75" : ""}>
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-indigo-600">Month {mod.monthNumber}</span>
                    {locked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                  </div>
                  <CardTitle className="text-sm">{mod.title}</CardTitle>
                </CardHeader>
                <CardContent className="px-3 pb-3 space-y-1">
                  {mod.lessons.map((l) => {
                    const done = activeStudent.completedLessonIds.includes(l.id);
                    const selected = l.id === activeLesson.id;
                    return (
                      <button
                        key={l.id}
                        disabled={locked}
                        onClick={() => handleSelect(l.id)}
                        className={`w-full text-left rounded-lg px-2.5 py-2 text-xs flex items-center justify-between gap-2 transition-colors ${
                          locked
                            ? "cursor-not-allowed text-slate-400"
                            : selected
                            ? "bg-indigo-50 text-indigo-800 font-semibold cursor-pointer"
                            : "text-slate-700 hover:bg-slate-100 cursor-pointer"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          ) : l.type === "video" ? (
                            <PlayCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          ) : (
                            <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="truncate">{l.title}</span>
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">{l.durationMinutes}m</span>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Lesson Viewer */}
        <div className="lg:col-span-8 space-y-4">
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge variant="indigo">Month {activeLesson.monthNumber}</Badge>
                    <Badge variant="outline" className="uppercase">{activeLesson.type}</Badge>
                    <span className="text-xs text-slate-500">{activeLesson.durationMinutes} min</span>
                  </div>
                  <h2 className="text-xl font-bold text-navy-900">{activeLesson.title}</h2>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={isBookmarked ? "secondary" : "outline"}
                    size="sm"
                    onClick={() => {
                      toggleBookmark(activeStudent.id, activeLesson.id);
                      toast.success(isBookmarked ? "Bookmark removed." : "Lesson bookmarked.");
                    }}
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-indigo-600 text-indigo-600" : ""}`} />
                  </Button>
                  <Button
                    variant={isCompleted ? "outline" : "teal"}
                    size="sm"
                    onClick={() => {
                      toggleLessonComplete(activeStudent.id, activeLesson.id);
                      toast.success(isCompleted ? "Marked incomplete." : "Lesson marked complete!");
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isCompleted ? "Completed" : "Mark Complete"}
                  </Button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {activeLesson.content}
              </div>

              {activeLesson.resourceUrl && (
                <a
                  href={activeLesson.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Open External Reference Resource <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <p className="text-xs font-semibold text-navy-900">Personal Study Notes</p>
                <Textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Write takeaways, questions for your mentor, or code snippets..."
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    saveLessonNote(activeStudent.id, activeLesson.id, noteDraft);
                    toast.success("Personal note saved.");
                  }}
                >
                  Save Note
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
