"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  FolderPlusIcon,
  GalleryIcon,
} from "@/components/Icons";
import {
  API_BASE_URL,
  createAlbum,
  fetchAlbums,
  type AdminAlbum,
  type AlbumCategory,
} from "@/lib/api";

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

function formatEventDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function GalleryManager() {
  const router = useRouter();
  const [albums, setAlbums] = useState<AdminAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Inline create form state
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<AlbumCategory>("projects");
  const [newLocation, setNewLocation] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAlbums()
      .then((list) => {
        if (!active) return;
        setAlbums(list);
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
  }, []);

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
      router.push(`/gallery/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create album.");
      setCreating(false);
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
            Create photo albums and open any album to upload photographs, edit
            captions, reorder frames, and select album covers.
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
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-navy">
          Albums ({albums.length})
        </h2>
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
                  const coverUrl =
                    resolveMediaUrl(album.cover_image) ||
                    resolveMediaUrl(album.photos[0]?.image);
                  const hasMissingCaptions = album.missing_captions_count > 0;
                  return (
                    <tr
                      key={album.id}
                      className="hover:bg-soft-background/60 transition-colors"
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
                        <Link
                          href={`/gallery/${album.id}`}
                          className="font-label text-label-sm text-primary hover:text-primary-hover"
                        >
                          Edit Album
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
