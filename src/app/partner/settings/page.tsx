"use client";

import React from "react";
import { useDemoStore } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PartnerSettingsPage() {
  const { activeCollege } = useDemoStore();
  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Institution Settings</h1>
        <p className="text-sm text-slate-600 mt-0.5">Manage authorized faculty contacts and report preferences.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-sm">Authorized Contacts</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><Label>Principal Name</Label><Input defaultValue={activeCollege.principalName} className="mt-1" /></div>
            <div><Label>Principal Email</Label><Input defaultValue={activeCollege.principalEmail} className="mt-1" /></div>
            <div><Label>Faculty Coordinator</Label><Input defaultValue={activeCollege.coordinatorName} className="mt-1" /></div>
            <div><Label>Coordinator Email</Label><Input defaultValue={activeCollege.coordinatorEmail} className="mt-1" /></div>
          </div>
          <Button variant="primary" size="sm" onClick={() => toast.success("Settings saved (Demo preview).")}>Save Preferences</Button>
        </CardContent>
      </Card>
    </div>
  );
}
