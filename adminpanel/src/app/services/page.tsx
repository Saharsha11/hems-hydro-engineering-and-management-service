"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { ServicesManager } from "@/components/services/ServicesManager";

export default function AdminServicesPage() {
  return <AdminShell>{() => <ServicesManager />}</AdminShell>;
}
