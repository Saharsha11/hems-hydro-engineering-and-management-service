"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/Icons";
import { useToast } from "@/components/ui/ToastProvider";
import {
  API_BASE_URL,
  deleteAlbum,
  deletePhoto,
  fetchAlbum,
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

function isSameMediaFile(
  a: string | null | undefined,
  b: string | null | undefined
): boolean {
  if (!a || !b) return false;
  if (a === b) return true;
  const norm = (s: string) => s.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
  return norm(a) === norm(b);
}

interface AlbumEditorProps {
  albumId: number;
}

export function AlbumEditor({ albumId }: AlbumEditorProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [album, setAlbum] = useState<AdminAlbum | null>(null);
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  function hydrate(data: AdminAlbum) {
    setAlbum(data);
    setPhotos(data.photos);
    setEditTitle(data.title);
    setEditCategory(data.category);
    setEditLocation(data.location);
    setEditEventDate(data.event_date || "");
    setEditDescription(data.description);
    setEditPublished(data.is_published);
    setEditFeatured(data.is_featured);
  }

  useEffect(() => {
    let active = true;
    fetchAlbum(albumId)
      .then((data) => {
        if (!active) return;
        hydrate(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load album.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [albumId]);

  async function reloadAlbum() {
    const data = await fetchAlbum(albumId);
    hydrate(data);
  }

  async function handleFiles(fileList: FileList | File[]) {
    if (!album) return;
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) {
      setError("Please select valid image files (JPG, PNG, WebP, or AVIF).");
      return;
    }

    const oversized = files.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      setError(`${oversized.name} exceeds the 10 MB per-image limit.`);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      await uploadAlbumPhotos(album.id, files);
      await reloadAlbum();
      showToast(
        `Uploaded ${files.length} photo${files.length === 1 ? "" : "s"}.`,
        "success"
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload photos.";
      setError(msg);
      showToast(msg, "error");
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
    if (!album) return;
    setError(null);
    try {
      const updated = await setAlbumCover(album.id, photoId);
      hydrate(updated);
      showToast("Album cover updated.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to set cover.";
      setError(msg);
      showToast(msg, "error");
    }
  }

  async function handleDeletePhoto(photoId: number) {
    if (!album) return;
    if (!window.confirm("Remove this photo from the album?")) return;
    setError(null);
    try {
      await deletePhoto(photoId);
      await reloadAlbum();
      showToast("Photo removed.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to remove photo.";
      setError(msg);
      showToast(msg, "error");
    }
  }

  async function handleSaveAlbum() {
    if (!album) return;
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setError("Album title cannot be empty.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateAlbum(album.id, {
        title: trimmedTitle,
        category: editCategory,
        location: editLocation.trim(),
        event_date: editEventDate || null,
        description: editDescription.trim(),
        is_published: editPublished,
        is_featured: editFeatured,
      });
      const updated = await saveAlbumOrderAndCaptions(
        album.id,
        photos.map((p, idx) => ({
          id: p.id,
          caption: p.caption.trim(),
          sort_order: idx,
        }))
      );
      hydrate(updated);
      showToast("Album details, photo order, and captions saved.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save album.";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAlbum() {
    if (!album) return;
    if (
      !window.confirm(
        `Delete album "${album.title}" and all of its photos? This cannot be undone.`
      )
    ) {
      return;
    }
    setError(null);
    try {
      await deleteAlbum(album.id);
      router.push("/gallery");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete album.");
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <p className="font-body text-body-md text-muted-text">
          Loading album editor...
        </p>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="py-16 flex flex-col items-center gap-4 text-center">
        <h1 className="font-headline text-headline-md text-navy">
          Album not found
        </h1>
        {error && (
          <p className="font-body text-body-sm text-error">{error}</p>
        )}
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-primary-hover"
        >
          <ArrowBackIcon className="w-4 h-4" />
          <span>Back to Albums</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <section className="flex flex-col gap-4 pb-6 border-b border-outline-variant">
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:text-primary-hover self-start"
        >
          <ArrowBackIcon className="w-4 h-4" />
          <span>Back to Albums</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-primary uppercase tracking-wider">
              Album Editor
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              {album.title}
            </h1>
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
              href={`${WEBSITE_HOME_URL}/gallery/${album.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-sm border border-outline bg-background text-navy font-label text-label-sm hover:border-primary transition-colors"
            >
              Preview Album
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
      </section>

      {error && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container rounded-sm px-4 py-3 flex items-center gap-2.5"
        >
          <AlertCircleIcon className="w-[18px] h-[18px] shrink-0" />
          <span className="font-body text-body-sm">{error}</span>
        </div>
      )}

      {/* Metadata Fields */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4 p-5 border border-outline-variant rounded-sm bg-soft-background/60">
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
            onChange={(e) => setEditCategory(e.target.value as AlbumCategory)}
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
      </section>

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
          Supports JPG, PNG, WebP, and AVIF up to 10 MB per image
        </span>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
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
            No photos uploaded to this album yet. Drop images above to add them.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {photos.map((photo, index) => {
            const imgUrl = resolveMediaUrl(photo.image) || "";
            const isCover = isSameMediaFile(album.cover_image, photo.image);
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
                      onChange={(e) => updateCaption(photo.id, e.target.value)}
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
    </div>
  );
}
