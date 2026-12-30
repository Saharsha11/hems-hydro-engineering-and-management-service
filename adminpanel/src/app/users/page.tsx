"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { UsersManager } from "@/components/users/UsersManager";

export default function AdminUsersPage() {
  return <AdminShell>{(user) => <UsersManager currentUser={user} />}</AdminShell>;
}
