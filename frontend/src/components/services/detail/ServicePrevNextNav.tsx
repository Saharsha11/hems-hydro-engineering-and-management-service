import Link from "next/link";
import { ArrowBackIcon, ArrowForwardIcon } from "@/components/Icons";
import type { ServiceFullDetail } from "@/types/content";

interface ServicePrevNextNavProps {
  prev: ServiceFullDetail;
  next: ServiceFullDetail;
}

export function ServicePrevNextNav({ prev, next }: ServicePrevNextNavProps) {
  return (
    <section className="bg-background py-10 border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link
          href={`/services/${prev.slug}`}
          className="group flex items-center gap-4 p-4 rounded-sm border border-outline-variant hover:border-primary hover:shadow-md hover:shadow-navy/5 transition-all duration-300 ease-out"
        >
          <ArrowBackIcon className="w-[22px] h-[22px] text-primary shrink-0 transition-transform duration-300 ease-out group-hover:-translate-x-1" />
          <div className="flex flex-col text-left">
            <span className="font-label text-label-sm text-muted-text uppercase tracking-wide">
              Previous Service
            </span>
            <span className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-300">
              {prev.title}
            </span>
          </div>
        </Link>

        <Link
          href={`/services/${next.slug}`}
          className="group flex items-center justify-end gap-4 p-4 rounded-sm border border-outline-variant hover:border-primary hover:shadow-md hover:shadow-navy/5 transition-all duration-300 ease-out"
        >
          <div className="flex flex-col text-right">
            <span className="font-label text-label-sm text-muted-text uppercase tracking-wide">
              Next Service
            </span>
            <span className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-300">
              {next.title}
            </span>
          </div>
          <ArrowForwardIcon className="w-[22px] h-[22px] text-primary shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
