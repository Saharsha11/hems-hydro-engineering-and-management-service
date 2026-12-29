import Link from "next/link";
import { ArrowForwardIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { AlbumItem } from "@/types/content";

interface FeaturedAlbumCardProps {
  album: AlbumItem;
}

export function FeaturedAlbumCard({ album }: FeaturedAlbumCardProps) {
  return (
    <section className="bg-background pt-14 pb-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <Reveal variant="zoom-in" duration={800}>
          <Link
            href={`/gallery/${album.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 border border-outline-variant rounded-sm overflow-hidden bg-navy text-on-navy transition-shadow duration-500 ease-out hover:shadow-xl hover:shadow-navy/15"
          >
            <div className="lg:col-span-8 overflow-hidden bg-soft-background">
              <img
                src={album.coverImage}
                alt={album.coverAlt}
                className="w-full h-80 lg:h-[420px] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
            <div className="lg:col-span-4 p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-3">
                <span className="self-start px-2.5 py-1 rounded-sm bg-accent text-on-accent font-label text-label-sm">
                  Featured Album
                </span>
                <h2 className="font-headline text-headline-md text-on-navy text-balance">
                  {album.title}
                </h2>
                {album.description && (
                  <p className="font-body text-body-md text-on-navy/80 text-pretty">
                    {album.description}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-2 pt-4 border-t border-on-navy/15">
                <div className="flex items-center justify-between text-on-navy/85">
                  <span className="font-body text-body-sm">
                    {album.location}
                  </span>
                  <span className="font-label text-label-md tabular-nums">
                    {album.photoCount} Photos
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-sm text-on-navy/70 tabular-nums">
                    {album.date}
                  </span>
                  <span className="font-label text-label-md text-on-navy inline-flex items-center gap-1.5">
                    <span>Open Album</span>
                    <ArrowForwardIcon className="w-[18px] h-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
