import type { Metadata } from "next";
import { DynamicGallery } from "@/components/gallery/DynamicGallery";

export const metadata: Metadata = {
  title: "HEMS — Gallery",
  description:
    "Visual documentation from hydropower headworks inspections, dam safety audits, technical training workshops, and river-basin surveys across Nepal.",
};

export default function GalleryPage() {
  return <DynamicGallery />;
}
