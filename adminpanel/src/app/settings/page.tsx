"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { SettingsManager } from "@/components/settings/SettingsManager";

export default function AdminSettingsPage() {
  return (
    <AdminShell>{(user) => <SettingsManager currentUser={user} />}</AdminShell>
  );
}
