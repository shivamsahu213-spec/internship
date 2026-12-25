"use client";

import React, { useState } from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function StudentProfilePage() {
  const { activeStudent, updateStudentProfile } = useDemoStore();
  const [bio, setBio] = useState(activeStudent.bio ?? "");
  const [githubUrl, setGithubUrl] = useState(activeStudent.githubUrl ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(activeStudent.linkedinUrl ?? "");
  const [phone, setPhone] = useState(activeStudent.phone);

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Student Profile</h1>
        <p className="text-sm text-slate-600 mt-0.5">Enrollment Ref: {activeStudent.enrollmentRef} · {activeStudent.collegeName}</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Personal & Portfolio Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><Label>Full Name</Label><Input value={activeStudent.name} disabled className="mt-1 bg-slate-50" /></div>
            <div><Label>Email</Label><Input value={activeStudent.email} disabled className="mt-1 bg-slate-50" /></div>
            <div><Label>Department / Sem</Label><Input value={`${activeStudent.department} · ${activeStudent.semester}`} disabled className="mt-1 bg-slate-50" /></div>
            <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" /></div>
            <div><Label>GitHub URL</Label><Input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="mt-1" placeholder="https://github.com/..." /></div>
            <div><Label>LinkedIn URL</Label><Input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="mt-1" placeholder="https://linkedin.com/in/..." /></div>
          </div>
          <div className="space-y-1">
            <Label>Short Bio</Label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() => {
                updateStudentProfile(activeStudent.id, { bio, githubUrl, linkedinUrl, phone });
                toast.success("Profile updated locally in Demo Mode.");
              }}
            >
              Save Changes
            </Button>
            <Button variant="outline" onClick={() => toast.info("Account deletion workflow is enabled in Production Mode.")}>
              Request Account Deletion
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
