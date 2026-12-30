"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { GalleryManager } from "@/components/gallery/GalleryManager";

export default function AdminGalleryPage() {
  return <AdminShell>{() => <GalleryManager />}</AdminShell>;
}
