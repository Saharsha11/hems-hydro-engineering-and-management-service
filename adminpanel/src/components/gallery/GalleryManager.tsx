"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  AlertCircleIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  CheckCircleIcon,
  FolderPlusIcon,
  GalleryIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/Icons";
import {
  API_BASE_URL,
  createAlbum,
  deleteAlbum,
  deletePhoto,
  fetchAlbums,
  saveAlbumOrderAndCaptions,
  setAlbumCover,
  updateAlbum,
  uploadAlbumPhotos,
  type AdminAlbum,
  type AdminPhoto,
  type AlbumCategory,
} from "@/lib/api";

const WEBSITE_HOME_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const CATEGORY_LABELS: Record<AlbumCategory, string> = {
  projects: "Projects",
  fieldwork: "Fieldwork",
  training: "Training",
  events: "Events",
};

const CATEGORY_OPTIONS: AlbumCategory[] = [
  "projects",
  "fieldwork",
  "training",
  "events",
];

function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function isSameMediaFile(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  const norm = (s: string) => s.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  return norm(a) === norm(b);
}

function formatEventDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function GalleryManager() {
  const [albums, setAlbums] = useState<AdminAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);

  // Inline create form state
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<AlbumCategory>("projects");
  const [newLocation, setNewLocation] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [creating, setCreating] = useState(false);

  // Selected album editable metadata
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState<AlbumCategory>("projects");
  const [editLocation, setEditLocation] = useState("");
  const [editEventDate, setEditEventDate] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPublished, setEditPublished] = useState(false);
  const [editFeatured, setEditFeatured] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editorRef = useRef<HTMLElement | null>(null);

  const selectedAlbum = albums.find((a) => a.id === selectedId) ?? null;

  const hydrateEditor = useCallback((album: AdminAlbum | null) => {
    if (!album) {
      setPhotos([]);
      setEditTitle("");
      setEditCategory("projects");
      setEditLocation("");
      setEditEventDate("");
      setEditDescription("");
      setEditPublished(false);
      setEditFeatured(false);
      return;
    }
    setPhotos(album.photos);
    setEditTitle(album.title);
    setEditCategory(album.category);
    setEditLocation(album.location);
    setEditEventDate(album.event_date || "");
    setEditDescription(album.description);
    setEditPublished(album.is_published);
    setEditFeatured(album.is_featured);
  }, []);

  const loadAlbums = useCallback(
    async (preferId?: number | null) => {
      setLoading(true);
      setError(null);
      try {
        const list = await fetchAlbums();
        setAlbums(list);
        const targetId =
          preferId !== undefined
            ? preferId
            : selectedId !== null && list.some((a) => a.id === selectedId)
              ? selectedId
              : (list[0]?.id ?? null);
        setSelectedId(targetId);
        hydrateEditor(list.find((a) => a.id === targetId) ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load albums.");
      } finally {
        setLoading(false);
      }
    },
    [hydrateEditor, selectedId]
  );

  useEffect(() => {
    let active = true;
    fetchAlbums()
      .then((list) => {
        if (!active) return;
        setAlbums(list);
        const firstId = list[0]?.id ?? null;
        setSelectedId(firstId);
        hydrateEditor(list[0] ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load albums.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hydrateEditor]);

  function selectAlbum(album: AdminAlbum) {
    setSelectedId(album.id);
    hydrateEditor(album);
    setNotice(null);
    setError(null);
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function replaceAlbumInList(updated: AdminAlbum) {
    setAlbums((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    if (selectedId === updated.id) {
      hydrateEditor(updated);
    }
  }

  async function handleCreateAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) {
      setError("Please enter an album title.");
      return;
    }

    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const created = await createAlbum({
        title: trimmedTitle,
        category: newCategory,
        location: newLocation.trim(),
        event_date: newEventDate || null,
        is_published: false,
        is_featured: false,
      });
      setAlbums((prev) => [created, ...prev]);
      setSelectedId(created.id);
      hydrateEditor(created);
      setShowCreate(false);
      setNewTitle("");
      setNewLocation("");
      setNewEventDate("");
      setNotice(`Album "${created.title}" created and opened for editing.`);
      setTimeout(() => {
        editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create album.");
    } finally {
      setCreating(false);
    }
  }

  async function handleFiles(fileList: FileList | File[]) {
    if (!selectedAlbum) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      setError("Please select valid image files (JPG, PNG, or WebP).");
      return;
    }

    const oversized = files.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      setError(`${oversized.name} exceeds the 10 MB per-image limit.`);
      return;
    }

    setUploading(true);
    setError(null);
    setNotice(null);
    try {
      await uploadAlbumPhotos(selectedAlbum.id, files);
      await loadAlbums(selectedAlbum.id);
      setNotice(
        `Uploaded ${files.length} photo${files.length === 1 ? "" : "s"} to "${selectedAlbum.title}".`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload photos.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragActive(false);
    if (event.dataTransfer.files?.length) {
      void handleFiles(event.dataTransfer.files);
    }
  }

  function movePhoto(index: number, direction: "left" | "right") {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  function updateCaption(photoId: number, caption: string) {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, caption } : p))
    );
  }

  async function handleSetCover(photoId: number) {
    if (!selectedAlbum) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await setAlbumCover(selectedAlbum.id, photoId);
      replaceAlbumInList(updated);
      setNotice("Album cover updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set cover.");
    }
  }

  async function handleDeletePhoto(photoId: number) {
    if (!selectedAlbum) return;
    if (!window.confirm("Remove this photo from the album?")) return;
    setError(null);
    setNotice(null);
    try {
      await deletePhoto(photoId);
      await loadAlbums(selectedAlbum.id);
      setNotice("Photo removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove photo.");
    }
  }

  async function handleSaveAlbum() {
    if (!selectedAlbum) return;
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setError("Album title cannot be empty.");
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateAlbum(selectedAlbum.id, {
        title: trimmedTitle,
        category: editCategory,
        location: editLocation.trim(),
        event_date: editEventDate || null,
        description: editDescription.trim(),
        is_published: editPublished,
        is_featured: editFeatured,
      });
      const updated = await saveAlbumOrderAndCaptions(
        selectedAlbum.id,
        photos.map((p, idx) => ({
          id: p.id,
          caption: p.caption.trim(),
          sort_order: idx,
        }))
      );
      replaceAlbumInList(updated);
      setNotice("Album cover, photo order, and captions saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save album.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAlbum() {
    if (!selectedAlbum) return;
    if (
      !window.confirm(
        `Delete album "${selectedAlbum.title}" and all of its photos? This cannot be undone.`
      )
    ) {
      return;
    }
    setError(null);
    setNotice(null);
    try {
      await deleteAlbum(selectedAlbum.id);
      const remaining = albums.filter((a) => a.id !== selectedAlbum.id);
      setAlbums(remaining);
      const nextId = remaining[0]?.id ?? null;
      setSelectedId(nextId);
      hydrateEditor(remaining[0] ?? null);
      setNotice(`Album "${selectedAlbum.title}" deleted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete album.");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Gallery
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
            Photo Albums &amp; Media
          </h1>
          <p className="font-body text-body-md text-muted-text">
            Manage field albums, upload site photographs, edit captions, reorder
            frames, and select album covers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover transition-colors self-start lg:self-auto cursor-pointer"
        >
          <FolderPlusIcon className="w-[18px] h-[18px]" />
          <span>Create Album</span>
        </button>
      </section>

      {/* Global Alerts */}
      {error && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
        >
          <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
          <span className="font-body text-body-sm">{error}</span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="bg-success-container text-on-success-container rounded-sm px-4 py-3 flex items-center gap-2.5"
        >
          <CheckCircleIcon className="w-[18px] h-[18px] shrink-0" />
          <span className="font-body text-body-sm">{notice}</span>
        </div>
      )}

      {/* Create Album Inline Panel */}
      {showCreate && (
        <section className="p-6 border border-outline-variant rounded-sm bg-soft-background flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-navy">
              Create New Album
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="font-label text-label-sm text-muted-text hover:text-navy cursor-pointer"
            >
              Close
            </button>
          </div>
          <form
            onSubmit={handleCreateAlbum}
            className="grid grid-cols-1 sm:grid-cols-4 gap-4"
          >
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="new-alb-title"
                className="font-label text-label-sm text-navy"
              >
                Album Title
              </label>
              <input
                id="new-alb-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Seti River Hydrological Survey"
                className="w-full px-3.5 py-2 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-alb-cat"
                className="font-label text-label-sm text-navy"
              >
                Category
              </label>
              <select
                id="new-alb-cat"
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as AlbumCategory)
                }
                className="w-full px-3.5 py-2 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-alb-loc"
                className="font-label text-label-sm text-navy"
              >
                Location
              </label>
              <input
                id="new-alb-loc"
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="Mid-Baneshwor, Kathmandu"
                className="w-full px-3.5 py-2 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="new-alb-date"
                className="font-label text-label-sm text-navy"
              >
                Event Date
              </label>
              <input
                id="new-alb-date"
                type="date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-sm border border-outline bg-background font-body text-body-md text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex items-end justify-end">
              <button
                type="submit"
                disabled={creating}
                className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                {creating ? "Creating..." : "Create & Open Editor"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Album List Table */}
      <section className="flex flex-col gap-4 pb-8 border-b border-outline-variant">
        <h2 className="font-headline text-headline-sm text-navy">Albums</h2>
        {loading ? (
          <div className="border border-outline-variant rounded-sm px-4 py-8 text-center">
            <p className="font-body text-body-sm text-muted-text">
              Loading albums...
            </p>
          </div>
        ) : albums.length === 0 ? (
          <div className="border border-outline-variant rounded-sm px-4 py-10 text-center bg-soft-background flex flex-col items-center gap-2">
            <GalleryIcon className="w-6 h-6 text-muted-text" />
            <p className="font-title text-title-md text-navy">
              No albums created yet
            </p>
            <p className="font-body text-body-sm text-muted-text">
              Click &ldquo;Create Album&rdquo; to start uploading project and
              fieldwork photographs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-outline-variant rounded-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-soft-background border-b border-outline-variant">
                <tr>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Album
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Category
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Date
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Photos
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy">
                    Status
                  </th>
                  <th className="py-3 px-4 font-label text-label-sm text-navy text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {albums.map((album) => {
                  const isSelected = album.id === selectedId;
                  const coverUrl =
                    resolveMediaUrl(album.cover_image) ||
                    resolveMediaUrl(album.photos[0]?.image);
                  const hasMissingCaptions = album.missing_captions_count > 0;
                  return (
                    <tr
                      key={album.id}
                      className={
                        isSelected ? "bg-primary-tint/40" : "hover:bg-soft-background/60"
                      }
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={album.title}
                              className="w-12 h-9 object-cover rounded-sm border border-outline-variant shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-9 rounded-sm border border-outline-variant bg-soft-background flex items-center justify-center text-muted-text shrink-0">
                              <GalleryIcon className="w-4 h-4" />
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="font-label text-label-md text-navy">
                              {album.title}
                            </span>
                            <span className="font-body text-body-sm text-muted-text">
                              {album.location || "No location set"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text">
                        {CATEGORY_LABELS[album.category] ?? album.category}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-muted-text tabular-nums">
                        {formatEventDate(album.event_date)}
                      </td>
                      <td className="py-3.5 px-4 font-body text-body-sm text-body-text tabular-nums">
                        {album.photo_count} photo
                        {album.photo_count === 1 ? "" : "s"}
                      </td>
                      <td className="py-3.5 px-4">
                        {hasMissingCaptions ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                            Missing Captions
                          </span>
                        ) : album.is_published ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-soft-background border border-outline-variant text-navy font-label text-label-sm">
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
                            Draft
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => selectAlbum(album)}
                          className="font-label text-label-sm text-primary hover:text-primary-hover cursor-pointer"
                        >
                          {isSelected ? "Editing" : "Edit Album"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Album Editor */}
      {selectedAlbum && (
        <section ref={editorRef} id="album-editor" className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-primary uppercase">
                Album Editor
              </span>
              <h2 className="font-headline text-headline-sm text-navy">
                {selectedAlbum.title}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDeleteAlbum}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-error/40 bg-background text-error font-label text-label-sm hover:bg-error-container transition-colors cursor-pointer"
              >
                <TrashIcon className="w-4 h-4" />
                <span>Delete Album</span>
              </button>
              <a
                href={`${WEBSITE_HOME_URL}/gallery`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
              >
                Preview Gallery
              </a>
              <button
                type="button"
                onClick={handleSaveAlbum}
                disabled={saving}
                className="px-5 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                {saving ? "Saving..." : "Save Album Order & Captions"}
              </button>
            </div>
          </div>

          {/* Album Metadata Fields */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-5 border border-outline-variant rounded-sm bg-soft-background/60">
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="edit-alb-title"
                className="font-label text-label-sm text-navy"
              >
                Title
              </label>
              <input
                id="edit-alb-title"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-alb-cat"
                className="font-label text-label-sm text-navy"
              >
                Category
              </label>
              <select
                id="edit-alb-cat"
                value={editCategory}
                onChange={(e) =>
                  setEditCategory(e.target.value as AlbumCategory)
                }
                className="w-full px-3 py-2 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-alb-date"
                className="font-label text-label-sm text-navy"
              >
                Event Date
              </label>
              <input
                id="edit-alb-date"
                type="date"
                value={editEventDate}
                onChange={(e) => setEditEventDate(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="edit-alb-loc"
                className="font-label text-label-sm text-navy"
              >
                Location
              </label>
              <input
                id="edit-alb-loc"
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div className="md:col-span-2 flex items-end gap-6 pb-1.5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                  className="rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-label text-label-sm text-navy">
                  Published
                </span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                  className="rounded-sm border-outline text-primary focus:ring-primary"
                />
                <span className="font-label text-label-sm text-navy">
                  Featured album
                </span>
              </label>
            </div>
            <div className="md:col-span-4 flex flex-col gap-1.5">
              <label
                htmlFor="edit-alb-desc"
                className="font-label text-label-sm text-navy"
              >
                Description
              </label>
              <textarea
                id="edit-alb-desc"
                rows={2}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Brief summary of the site visit, fieldwork campaign, or event..."
                className="w-full px-3 py-2 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Drag-and-Drop Upload Zone */}
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-sm px-6 py-8 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors ${
              dragActive
                ? "border-primary bg-primary-tint/50"
                : "border-outline bg-soft-background hover:border-primary"
            }`}
          >
            <UploadIcon className="w-7 h-7 text-primary" />
            <span className="font-title text-title-md text-navy">
              {uploading
                ? "Uploading photos..."
                : "Drag and drop site photos here, or browse files"}
            </span>
            <span className="font-body text-body-sm text-muted-text">
              Supports JPG, PNG, and WebP up to 10 MB per image
            </span>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/*"
              disabled={uploading}
              onChange={(e) => {
                if (e.target.files?.length) {
                  void handleFiles(e.target.files);
                }
              }}
              className="sr-only"
            />
          </label>

          {/* Photo Grid */}
          {photos.length === 0 ? (
            <div className="border border-outline-variant rounded-sm px-4 py-10 text-center">
              <p className="font-body text-body-sm text-muted-text">
                No photos uploaded to this album yet. Drop images above to add
                them.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {photos.map((photo, index) => {
                const imgUrl = resolveMediaUrl(photo.image) || "";
                const isCover = isSameMediaFile(
                  selectedAlbum.cover_image,
                  photo.image
                );
                return (
                  <div
                    key={photo.id}
                    className={`border rounded-sm bg-background flex flex-col overflow-hidden ${
                      isCover ? "border-primary" : "border-outline-variant"
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={imgUrl}
                        alt={photo.caption || `Album photo ${index + 1}`}
                        className="w-full h-40 object-cover border-b border-outline-variant"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        aria-label="Delete photo"
                        title="Delete photo"
                        className="absolute top-2 right-2 p-1.5 rounded-sm bg-background/90 text-error border border-outline-variant hover:bg-error-container transition-colors cursor-pointer"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="p-3.5 flex flex-col gap-3 flex-1 justify-between">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`caption-${photo.id}`}
                          className="font-label text-label-sm text-muted-text"
                        >
                          Caption
                        </label>
                        <input
                          id={`caption-${photo.id}`}
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            updateCaption(photo.id, e.target.value)
                          }
                          placeholder="Add photo caption..."
                          className="w-full px-2.5 py-1.5 rounded-sm border border-outline bg-background font-body text-body-sm text-navy focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => movePhoto(index, "left")}
                            disabled={index === 0}
                            aria-label="Move photo left"
                            className="p-1 rounded-sm border border-outline-variant text-muted-text hover:text-navy disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowBackIcon className="w-[15px] h-[15px]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePhoto(index, "right")}
                            disabled={index === photos.length - 1}
                            aria-label="Move photo right"
                            className="p-1 rounded-sm border border-outline-variant text-muted-text hover:text-navy disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowForwardIcon className="w-[15px] h-[15px]" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSetCover(photo.id)}
                          className={
                            isCover
                              ? "px-2.5 py-1 rounded-sm bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                              : "px-2.5 py-1 rounded-sm border border-outline text-navy font-label text-label-sm hover:border-primary cursor-pointer"
                          }
                        >
                          {isCover ? "Album Cover" : "Set as Cover"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
