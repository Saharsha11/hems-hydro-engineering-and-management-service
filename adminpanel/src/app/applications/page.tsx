"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { ApplicationsManager } from "@/components/applications/ApplicationsManager";

export default function AdminApplicationsPage() {
  return (
    <AdminShell>{(user) => <ApplicationsManager currentUser={user} />}</AdminShell>
  );
}
