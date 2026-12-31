"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  CalendarIcon,
  CloseIcon,
  LocationPinIcon,
} from "@/components/Icons";
import { fetchPublicJson, resolveMediaUrl, type ApiAlbum } from "@/lib/api";

function formatAlbumDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface DynamicAlbumDetailProps {
  slug: string;
}

export function DynamicAlbumDetail({ slug }: DynamicAlbumDetailProps) {
  const [loading, setLoading] = useState(true);
  const [album, setAlbum] = useState<ApiAlbum | null>(null);
  const [prevAlbum, setPrevAlbum] = useState<ApiAlbum | null>(null);
  const [nextAlbum, setNextAlbum] = useState<ApiAlbum | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublicJson<ApiAlbum>(`/api/public/albums/${encodeURIComponent(slug)}/`),
      fetchPublicJson<ApiAlbum[]>("/api/public/albums/"),
    ])
      .then(([detail, list]) => {
        if (!active) return;
        setAlbum(detail);
        if (detail && list && list.length > 1) {
          const idx = list.findIndex((item) => item.slug === detail.slug);
          if (idx >= 0) {
            setPrevAlbum(idx > 0 ? list[idx - 1] : null);
            setNextAlbum(idx < list.length - 1 ? list[idx + 1] : null);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const photos = album?.photos ?? [];

  useEffect(() => {
    if (lightboxIdx === null || photos.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowLeft") {
        setLightboxIdx((curr) =>
          curr === null ? null : (curr - 1 + photos.length) % photos.length
        );
      }
      if (e.key === "ArrowRight") {
        setLightboxIdx((curr) =>
          curr === null ? null : (curr + 1) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIdx, photos.length]);

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!album) {
    return (
      <section className="bg-background py-28">
        <div className="max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-headline-lg text-navy">
            Album not found
          </h1>
          <p className="font-body text-body-md text-muted-text">
            This album may have been removed or is not currently published.
          </p>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors"
          >
            <ArrowBackIcon className="w-4 h-4" />
            <span>Back to Gallery</span>
          </Link>
        </div>
      </section>
    );
  }

  const activePhoto =
    lightboxIdx !== null ? (photos[lightboxIdx] ?? null) : null;

  return (
    <>
      {/* 1. Breadcrumb, Title, Date, Location, Photo Count & Description */}
      <section className="bg-soft-background contour-bg-light border-b border-outline-variant py-14">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-muted-text">
            <Link href="/" className="font-body text-body-sm hover:text-primary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/gallery"
              className="font-body text-body-sm hover:text-primary"
            >
              Gallery
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-body text-body-sm text-navy">
              {album.title}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-3 max-w-3xl">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy text-balance">
                {album.title}
              </h1>
              {album.description && (
                <p className="font-body text-body-lg text-body-text text-pretty">
                  {album.description}
                </p>
              )}
            </div>

            {photos.length > 0 && (
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(0)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  <span>Open Lightbox</span>
                </button>
              </div>
            )}
          </div>

          <dl className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-4 border-t border-outline-variant text-muted-text">
            {album.event_date && (
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-[18px] h-[18px] text-primary shrink-0" />
                <dd className="font-body text-body-md text-navy tabular-nums">
                  {formatAlbumDate(album.event_date)}
                </dd>
              </div>
            )}
            {album.location && (
              <div className="flex items-center gap-2">
                <LocationPinIcon className="w-[18px] h-[18px] text-primary shrink-0" />
                <dd className="font-body text-body-md text-navy">
                  {album.location}
                </dd>
              </div>
            )}
            <div className="flex items-center gap-2">
              <dd className="font-body text-body-md text-navy tabular-nums">
                {photos.length} Photo{photos.length === 1 ? "" : "s"}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. Masonry Photo Grid / Empty State */}
      <section className="bg-background py-16 border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-6">
          {photos.length === 0 ? (
            <div className="bg-soft-background border border-outline-variant rounded-sm p-14 text-center flex flex-col items-center gap-4">
              <div className="flex flex-col gap-1.5 max-w-md">
                <h2 className="font-title text-title-md text-navy">
                  No photos uploaded to this album yet
                </h2>
                <p className="font-body text-body-md text-body-text">
                  Field documentation from this album will appear here once
                  photos are uploaded.
                </p>
              </div>
              <Link
                href="/gallery"
                className="px-5 py-2.5 rounded-sm bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors"
              >
                Back to all albums
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo, idx) => {
                const imgUrl = resolveMediaUrl(photo.image);
                return (
                  <figure
                    key={photo.id}
                    onClick={() => setLightboxIdx(idx)}
                    className="border border-outline-variant rounded-sm overflow-hidden bg-soft-background cursor-pointer group flex flex-col"
                  >
                    <div className="w-full aspect-[4/3] overflow-hidden bg-soft-background">
                      <img
                        src={imgUrl}
                        alt={photo.caption || `${album.title} photo ${idx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    {photo.caption && (
                      <figcaption className="p-3.5 font-body text-body-sm text-body-text">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. Previous & Next Album Links */}
      {(prevAlbum || nextAlbum) && (
        <section className="bg-soft-background py-12">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {prevAlbum ? (
              <Link
                href={`/gallery/${prevAlbum.slug}`}
                className="bg-background border border-outline-variant rounded-sm p-6 flex items-center gap-4 hover:border-primary transition-colors"
              >
                <ArrowBackIcon className="w-5 h-5 text-primary shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-muted-text uppercase tracking-wider">
                    Previous Album
                  </span>
                  <span className="font-title text-title-md text-navy">
                    {prevAlbum.title}
                  </span>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextAlbum && (
              <Link
                href={`/gallery/${nextAlbum.slug}`}
                className="bg-background border border-outline-variant rounded-sm p-6 flex items-center justify-between gap-4 hover:border-primary transition-colors text-right sm:justify-end"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-muted-text uppercase tracking-wider">
                    Next Album
                  </span>
                  <span className="font-title text-title-md text-navy">
                    {nextAlbum.title}
                  </span>
                </div>
                <ArrowForwardIcon className="w-5 h-5 text-primary shrink-0" />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* 4. Full-Screen Dark Navy Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-navy text-on-navy flex flex-col justify-between p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-label text-label-md text-on-navy tabular-nums">
              {lightboxIdx + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-on-navy/25 text-on-navy hover:bg-on-navy/10 font-label text-label-sm cursor-pointer"
            >
              <CloseIcon className="w-[18px] h-[18px]" />
              <span>Close</span>
            </button>
          </div>

          <div className="flex-1 flex items-center justify-between gap-6 my-4 min-h-0">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx(
                  (lightboxIdx - 1 + photos.length) % photos.length
                )
              }
              aria-label="Previous photo"
              className="w-11 h-11 rounded-sm border border-on-navy/25 flex items-center justify-center text-on-navy hover:bg-on-navy/10 shrink-0 cursor-pointer"
            >
              <ArrowBackIcon className="w-5 h-5" />
            </button>

            <div className="flex-1 flex flex-col items-center justify-center gap-3 max-h-full min-w-0">
              <img
                src={resolveMediaUrl(activePhoto.image)}
                alt={activePhoto.caption || `${album.title} photo`}
                className="max-h-[65vh] max-w-full object-contain rounded-sm border border-on-navy/20"
              />
              {activePhoto.caption && (
                <p className="font-body text-body-md text-on-navy/90 text-center max-w-2xl">
                  {activePhoto.caption}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
              aria-label="Next photo"
              className="w-11 h-11 rounded-sm border border-on-navy/25 flex items-center justify-center text-on-navy hover:bg-on-navy/10 shrink-0 cursor-pointer"
            >
              <ArrowForwardIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-2.5 overflow-x-auto pt-2 border-t border-on-navy/15">
            {photos.map((thumb, idx) => {
              const isActive = idx === lightboxIdx;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`w-16 h-12 rounded-sm overflow-hidden border-2 shrink-0 cursor-pointer transition-opacity ${
                    isActive
                      ? "border-accent opacity-100"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={resolveMediaUrl(thumb.image)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
