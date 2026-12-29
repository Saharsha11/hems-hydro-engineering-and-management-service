import type { Metadata } from "next";
import { AlbumGridSection } from "@/components/gallery/AlbumGridSection";
import { FeaturedAlbumCard } from "@/components/gallery/FeaturedAlbumCard";
import { GalleryHeader } from "@/components/gallery/GalleryHeader";
import {
  ALBUM_FILTERS,
  DEFAULT_ALBUMS,
  FEATURED_ALBUM,
} from "@/data/gallery";

export const metadata: Metadata = {
  title: "HEMS — Gallery",
  description:
    "Visual documentation from hydropower headworks inspections, dam safety audits, technical training workshops, and river-basin surveys across Nepal.",
};

export default function GalleryPage() {
  return (
    <>
      <GalleryHeader />
      <FeaturedAlbumCard album={FEATURED_ALBUM} />
      <AlbumGridSection albums={DEFAULT_ALBUMS} filters={ALBUM_FILTERS} />
    </>
  );
}
