"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { PagesEditor } from "@/components/pages/PagesEditor";

export default function AdminPagesPage() {
  return <AdminShell>{() => <PagesEditor />}</AdminShell>;
}
