"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { ProjectsManager } from "@/components/projects/ProjectsManager";

export default function AdminProjectsPage() {
  return <AdminShell>{() => <ProjectsManager />}</AdminShell>;
}
