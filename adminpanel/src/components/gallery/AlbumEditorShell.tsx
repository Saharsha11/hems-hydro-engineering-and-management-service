"use client";

import { AdminShell } from "@/components/layout/AdminShell";
import { AlbumEditor } from "@/components/gallery/AlbumEditor";

export function AlbumEditorShell({ albumId }: { albumId: number }) {
  return <AdminShell>{() => <AlbumEditor albumId={albumId} />}</AdminShell>;
}
