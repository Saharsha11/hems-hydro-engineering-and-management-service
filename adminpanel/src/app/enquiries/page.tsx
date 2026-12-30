"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { EnquiriesManager } from "@/components/enquiries/EnquiriesManager";

export default function AdminEnquiriesPage() {
  return <AdminShell>{() => <EnquiriesManager />}</AdminShell>;
}
