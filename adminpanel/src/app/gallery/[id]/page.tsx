import { Suspense } from "react";
import { AlbumEditorShell } from "@/components/gallery/AlbumEditorShell";

async function AlbumEditorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AlbumEditorShell albumId={Number(id)} />;
}

export default function AdminAlbumEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-soft-background flex items-center justify-center">
          <p className="font-body text-body-md text-muted-text">
            Loading album editor...
          </p>
        </div>
      }
    >
      <AlbumEditorContent params={params} />
    </Suspense>
  );
}
