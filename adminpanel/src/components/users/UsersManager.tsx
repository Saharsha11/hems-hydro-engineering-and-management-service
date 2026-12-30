"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  UserPlusIcon,
  WarningIcon,
} from "@/components/Icons";
import {
  createUser,
  deleteUser,
  fetchUsers,
  updateUser,
  type AdminManagedUser,
  type AdminUser,
} from "@/lib/api";

const ROLE_LABELS: Record<AdminManagedUser["role"], string> = {
  admin: "Administrator",
  editor: "Content Editor",
  hr: "HR Reviewer",
};

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface UsersManagerProps {
  currentUser: AdminUser;
}

export function UsersManager({ currentUser }: UsersManagerProps) {
  const isAdmin = currentUser.is_superuser || currentUser.role === "admin";

  const [users, setUsers] = useState<AdminManagedUser[]>([]);
  const [loading, setLoading] = useState(isAdmin);
  const [pendingDelete, setPendingDelete] = useState<AdminManagedUser | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminManagedUser["role"]>("editor");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    fetchUsers()
      .then((list) => {
        if (!active) return;
        setUsers(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-1.5 pb-6 border-b border-outline-variant">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Users
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Admin Users &amp; Roles
          </h1>
        </section>
        <div className="border border-outline-variant rounded-sm bg-soft-background p-8 flex items-center gap-3">
          <WarningIcon className="w-5 h-5 text-navy shrink-0" />
          <p className="font-body text-body-md text-body-text">
            Only Administrator accounts can view or manage staff users and roles.
          </p>
        </div>
      </div>
    );
  }

  async function handleToggleActive(user: AdminManagedUser) {
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateUser(user.id, { is_active: !user.is_active });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setSuccess(
        `${updated.name || updated.email} is now ${
          updated.is_active ? "active" : "inactive"
        }.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user.");
    }
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteUser(pendingDelete.id);
      setUsers((prev) => prev.filter((u) => u.id !== pendingDelete.id));
      setSuccess(
        `Removed access for ${pendingDelete.name || pendingDelete.email}.`
      );
      setPendingDelete(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove user.");
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail.includes("@") || password.length < 8) {
      setError(
        "Enter a full name, valid email address, and a password of at least 8 characters."
      );
      setSuccess(null);
      return;
    }

    setCreating(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await createUser({
        name: trimmedName,
        email: trimmedEmail,
        role,
        password,
      });
      setUsers((prev) => [created, ...prev]);
      setName("");
      setEmail("");
      setRole("editor");
      setPassword("");
      setSuccess(
        `Created account for ${created.name} (${ROLE_LABELS[created.role]}).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Users
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Admin Users &amp; Roles
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Manage staff access levels and add HEMS team members to the
            operations console.
          </p>
        </div>

        <a
          href="#add-user"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto"
        >
          <UserPlusIcon className="w-[18px] h-[18px]" />
          <span>Add User</span>
        </a>
      </section>

      {/* Remove User Confirmation */}
      {pendingDelete && (
        <div
          role="alertdialog"
          className="border border-error bg-error-container text-on-error-container rounded-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <WarningIcon className="w-5 h-5 shrink-0" />
            <span className="font-body text-body-md">
              Remove admin access for{" "}
              {pendingDelete.name || pendingDelete.email}?
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPendingDelete(null)}
              className="px-3.5 py-1.5 rounded-sm border border-outline bg-background text-navy font-label text-label-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="px-3.5 py-1.5 rounded-sm bg-error text-on-primary font-label text-label-sm disabled:opacity-60 cursor-pointer"
            >
              {deleting ? "Removing..." : "Revoke Access"}
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <section className="flex flex-col gap-4 pb-8 border-b border-outline-variant">
        {loading ? (
          <div className="border border-outline-variant rounded-sm px-4 py-8 text-center">
            <p className="font-body text-body-sm text-muted-text">
              Loading users...
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-outline-variant rounded-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-background border-b border-outline-variant">
                <tr>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Name
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Email
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Role
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Created
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => {
                  const isSelf = u.id === currentUser.id;
                  return (
                    <tr key={u.id} className="hover:bg-soft-background/60">
                      <td className="py-3.5 px-4 font-label text-label-md text-navy">
                        {u.name || "—"}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-navy">
                        {u.is_superuser
                          ? "Superuser"
                          : (ROLE_LABELS[u.role] ?? u.role)}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                        {formatDate(u.created_at)}
                      </td>
                      <td className="py-3.5 px-4">
                        {u.is_active ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-navy font-label text-label-sm">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-3 whitespace-nowrap">
                        {isSelf ? (
                          <span className="font-body text-body-sm text-muted-text">
                            You
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(u)}
                              className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                            >
                              {u.is_active ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(u)}
                              className="font-label text-label-sm text-muted-text hover:text-error cursor-pointer"
                            >
                              Remove
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add User Form */}
      <section
        id="add-user"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="font-label text-label-sm text-primary uppercase">
            Add User
          </span>
          <h2 className="font-headline text-headline-sm text-navy">
            Create Staff Account
          </h2>
          <p className="font-body text-body-sm text-muted-text">
            Assign a role to control access: Administrators manage everything,
            HR Reviewers handle vacancies &amp; private CVs, and Content Editors
            manage site content.
          </p>
        </div>

        <form
          onSubmit={handleCreateUser}
          className="lg:col-span-8 flex flex-col gap-5"
          noValidate
        >
          {error && (
            <div
              role="alert"
              className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
            >
              <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
              <span className="font-body text-body-sm">{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="bg-success-container text-on-success-container rounded-sm px-4 py-3 flex items-center gap-2.5"
            >
              <CheckCircleIcon className="w-[18px] h-[18px] shrink-0" />
              <span className="font-body text-body-sm">{success}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="usr-name"
                className="font-label text-label-sm text-navy"
              >
                Full Name *
              </label>
              <input
                id="usr-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Swayambhu Shakya"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="usr-email"
                className="font-label text-label-sm text-navy"
              >
                Email Address *
              </label>
              <input
                id="usr-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hems-nepal.com"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="usr-role"
                className="font-label text-label-sm text-navy"
              >
                Role
              </label>
              <select
                id="usr-role"
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as AdminManagedUser["role"])
                }
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="editor">Content Editor</option>
                <option value="hr">HR Reviewer</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="usr-password"
                className="font-label text-label-sm text-navy"
              >
                Temporary Password *
              </label>
              <input
                id="usr-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {creating ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
