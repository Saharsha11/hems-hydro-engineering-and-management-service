"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDownIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { AlbumCategory, AlbumItem } from "@/types/content";

interface AlbumGridSectionProps {
  albums: AlbumItem[];
  filters: { id: "all" | AlbumCategory; label: string }[];
}

export function AlbumGridSection({ albums, filters }: AlbumGridSectionProps) {
  const [activeFilter, setActiveFilter] = useState<"all" | AlbumCategory>(
    "all"
  );
  const [expanded, setExpanded] = useState(false);

  const visibleAlbums = albums.filter((album) => {
    const matches = activeFilter === "all" || album.category === activeFilter;
    return matches && (!album.isExtra || expanded || activeFilter !== "all");
  });

  const showLoadMore = !expanded && activeFilter === "all" && albums.some((a) => a.isExtra);

  return (
    <section className="bg-background py-12 pb-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
          <div
            role="tablist"
            aria-label="Album categories"
            className="flex flex-wrap items-center gap-2"
          >
            {filters.map((filter) => {
              const isActive = filter.id === activeFilter;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`px-4 py-2 rounded-sm font-label text-label-md transition-colors duration-300 ease-out cursor-pointer ${
                    isActive
                      ? "bg-primary text-on-primary"
                      : "bg-soft-background text-body-text border border-outline-variant hover:border-primary"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
          <span className="font-body text-body-sm text-muted-text tabular-nums">
            Showing {visibleAlbums.length} of {albums.length} albums
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-12">
          {visibleAlbums.map((album, index) => (
            <Reveal
              key={`${activeFilter}-${album.slug}`}
              variant="fade-up"
              delay={Math.min(index, 2) * 100}
              duration={700}
              className={album.colSpan}
            >
              <Link
                href={`/gallery/${album.slug}`}
                className="group flex flex-col gap-4"
              >
                <div className="relative pt-3 pr-3">
                  <div
                    className="absolute inset-x-3 top-0 bottom-3 rounded-sm border border-outline bg-soft-background transition-transform duration-500 ease-out group-hover:translate-x-2 group-hover:-translate-y-1.5 group-hover:rotate-1"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-x-1.5 top-1.5 bottom-1.5 rounded-sm border border-outline-variant bg-background transition-transform duration-500 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <div className="relative overflow-hidden rounded-sm border border-outline-variant bg-soft-background">
                    <img
                      src={album.coverImage}
                      alt={album.coverAlt}
                      className={`w-full ${album.imageHeightClass} object-cover ${album.objectPositionClass ?? ""} transition-transform duration-700 ease-out group-hover:scale-105`}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-primary">
                      {album.category}
                    </span>
                    <span className="font-label text-label-sm text-muted-text tabular-nums">
                      {album.photoCount} Photos
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-300">
                    {album.title}
                  </h3>
                  <span className="font-body text-body-sm text-muted-text tabular-nums">
                    {album.date}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {showLoadMore && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="group inline-flex items-center gap-2 px-7 py-3 rounded-sm border border-outline bg-soft-background text-navy font-label text-label-md hover:border-primary hover:text-primary transition-colors duration-300 cursor-pointer"
            >
              <span>Load more albums</span>
              <ChevronDownIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-y-0.5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
