"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { TeamManager } from "@/components/team/TeamManager";

export default function AdminTeamPage() {
  return <AdminShell>{() => <TeamManager />}</AdminShell>;
}
