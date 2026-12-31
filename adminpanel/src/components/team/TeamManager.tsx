"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircleIcon,
  CloseIcon,
  PlusIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/Icons";
import { useToast } from "@/components/ui/ToastProvider";
import {
  API_BASE_URL,
  createTeamMember,
  deleteTeamMember,
  fetchTeamMembers,
  updateTeamMember,
  type AdminTeamMember,
} from "@/lib/api";

function resolvePhotoUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export function TeamManager() {
  const { showToast } = useToast();
  const [members, setMembers] = useState<AdminTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchTeamMembers()
      .then((list) => {
        if (!active) return;
        setMembers(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load team.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Lock background scroll & handle Escape while modal is open
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

  function openAddModal() {
    setEditingId(null);
    setName("");
    setPosition("");
    setSortOrder(members.length);
    setPhotoFile(null);
    setPhotoPreview(null);
    setError(null);
    setModalOpen(true);
  }

  function openEditModal(member: AdminTeamMember) {
    setEditingId(member.id);
    setName(member.name);
    setPosition(member.position);
    setSortOrder(member.sort_order);
    setPhotoFile(null);
    setPhotoPreview(resolvePhotoUrl(member.photo));
    setError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !position.trim()) {
      setError("Full name and position are required.");
      return;
    }

    setSaving(true);
    setError(null);

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("position", position.trim());
    formData.append("sort_order", String(Math.max(0, Number(sortOrder) || 0)));
    if (photoFile) {
      formData.append("photo", photoFile);
    }

    try {
      if (editingId !== null) {
        const updated = await updateTeamMember(editingId, formData);
        setMembers((prev) =>
          prev
            .map((m) => (m.id === updated.id ? updated : m))
            .sort((a, b) => a.sort_order - b.sort_order)
        );
        showToast(`Updated "${updated.name}".`, "success");
      } else {
        const created = await createTeamMember(formData);
        setMembers((prev) =>
          [...prev, created].sort((a, b) => a.sort_order - b.sort_order)
        );
        showToast(`Added "${created.name}" to the team.`, "success");
      }
      setModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save team member.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(member: AdminTeamMember) {
    if (!window.confirm(`Remove "${member.name}" from the team?`)) return;
    setError(null);
    try {
      await deleteTeamMember(member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      if (editingId === member.id) setModalOpen(false);
      showToast(`Removed "${member.name}".`, "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to remove team member.";
      setError(msg);
      showToast(msg, "error");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Team
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Leadership &amp; Engineers
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Manage team members displayed on the About Us page.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto cursor-pointer"
        >
          <PlusIcon className="w-[18px] h-[18px]" />
          <span>Add Team Member</span>
        </button>
      </section>

      {error && !modalOpen && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
        >
          <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
          <span className="font-body text-body-sm">{error}</span>
        </div>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-navy">
          Team Members ({members.length})
        </h2>

        {loading ? (
          <div className="border border-outline-variant rounded-sm p-8 text-center">
            <p className="font-body text-body-sm text-muted-text">
              Loading team...
            </p>
          </div>
        ) : members.length === 0 ? (
          <div className="border border-outline-variant rounded-sm bg-soft-background p-10 text-center flex flex-col items-center gap-3">
            <p className="font-body text-body-sm text-muted-text">
              No team members in the database yet. Click &ldquo;Add Team
              Member&rdquo; to create one.
            </p>
          </div>
        ) : (
          <div className="border border-outline-variant rounded-sm divide-y divide-outline-variant">
            {members.map((m) => {
              const photo = resolvePhotoUrl(m.photo);
              return (
                <div
                  key={m.id}
                  className="p-4 flex items-center justify-between gap-4 bg-background hover:bg-soft-background/60 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {photo ? (
                      <img
                        src={photo}
                        alt={m.name}
                        className="w-12 h-12 rounded-sm object-cover border border-outline-variant shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-sm bg-navy text-on-navy flex items-center justify-center font-label text-label-sm shrink-0">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-navy truncate">
                        {m.name}
                      </p>
                      <p className="font-body text-body-sm text-muted-text truncate">
                        {m.position} · Order {m.sort_order}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(m)}
                      className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      aria-label={`Remove ${m.name}`}
                      className="text-error hover:text-error/80 cursor-pointer"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Popup Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-modal-title"
        >
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-[1px]"
            onClick={closeModal}
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto border border-outline-variant rounded-sm bg-background shadow-2xl p-6 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <h2
                id="team-modal-title"
                className="font-headline text-headline-sm text-navy"
              >
                {editingId !== null ? "Edit Team Member" : "Add Team Member"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="p-1.5 rounded-sm text-muted-text hover:text-navy hover:bg-soft-background transition-colors cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
              >
                <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
                <span className="font-body text-body-sm">{error}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-navy">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-navy">
                Position / Role *
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Managing Director / Sr. Hydropower Engineer"
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-navy">
                Sort Order
              </label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-navy">
                Portrait Photo
              </label>
              <div className="flex items-center gap-3">
                {photoPreview && (
                  <img
                    src={photoPreview}
                    alt="Portrait preview"
                    className="w-16 h-16 object-cover rounded-sm border border-outline-variant shrink-0"
                  />
                )}
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-outline bg-background font-label text-label-sm text-navy hover:border-primary cursor-pointer">
                  <UploadIcon className="w-4 h-4" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setPhotoFile(file);
                        setPhotoPreview(URL.createObjectURL(file));
                      }
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                {saving ? "Saving..." : "Save Member"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
