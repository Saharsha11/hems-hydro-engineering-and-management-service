"use client";

import { useEffect, useState } from "react";
import { AlbumGridSection } from "@/components/gallery/AlbumGridSection";
import { FeaturedAlbumCard } from "@/components/gallery/FeaturedAlbumCard";
import { GalleryHeader } from "@/components/gallery/GalleryHeader";
import { ALBUM_FILTERS } from "@/data/gallery";
import { fetchPublicJson, resolveMediaUrl, type ApiAlbum } from "@/lib/api";
import type { AlbumCategory, AlbumItem } from "@/types/content";

function formatAlbumDate(dateStr: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function toCategory(cat: ApiAlbum["category"]): AlbumCategory {
  if (cat === "fieldwork") return "Fieldwork";
  if (cat === "training") return "Training";
  if (cat === "events") return "Events";
  return "Projects";
}

export function DynamicGallery() {
  const [loading, setLoading] = useState(true);
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [featured, setFeatured] = useState<AlbumItem | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicJson<ApiAlbum[]>("/api/public/albums/")
      .then((list) => {
        if (!active || !list || list.length === 0) return;
        const mapped: AlbumItem[] = list.map((a, idx) => ({
          slug: a.slug,
          title: a.title,
          category: toCategory(a.category),
          description: a.description,
          location: a.location,
          date: formatAlbumDate(a.event_date),
          photoCount: a.photo_count,
          coverImage:
            resolveMediaUrl(a.cover_image) ||
            resolveMediaUrl(a.photos?.[0]?.image) ||
            "/images/project_spillway_weir.avif",
          coverAlt: a.title,
          colSpan:
            idx % 3 === 0
              ? "md:col-span-6 lg:col-span-8"
              : "md:col-span-6 lg:col-span-4",
          imageHeightClass: "h-72",
          isFeatured: a.is_featured,
        }));
        const featuredOne = mapped.find((a) => a.isFeatured) ?? mapped[0];
        setFeatured(featuredOne);
        setAlbums(mapped.filter((a) => a.slug !== featuredOne.slug));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <>
        <GalleryHeader />
        <div className="min-h-[40vh] bg-background flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <GalleryHeader />
      {featured ? (
        <>
          <FeaturedAlbumCard album={featured} />
          {albums.length > 0 && (
            <AlbumGridSection albums={albums} filters={ALBUM_FILTERS} />
          )}
        </>
      ) : (
        <section className="bg-background py-24">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="font-headline text-headline-sm text-navy">
              No albums published yet
            </h2>
            <p className="mt-2 font-body text-body-md text-muted-text">
              Published project and fieldwork albums will appear here.
            </p>
          </div>
        </section>
      )}
    </>
  );
}
