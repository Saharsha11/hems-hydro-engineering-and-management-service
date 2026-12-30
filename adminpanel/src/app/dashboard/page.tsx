"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { OverviewContent } from "@/components/dashboard/OverviewContent";

export default function DashboardPage() {
  return <AdminShell>{(user) => <OverviewContent user={user} />}</AdminShell>;
}
