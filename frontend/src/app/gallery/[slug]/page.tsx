import { Suspense } from "react";
import { DynamicAlbumDetail } from "@/components/gallery/DynamicAlbumDetail";

async function AlbumDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DynamicAlbumDetail slug={slug} />;
}

export default function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-background flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        </div>
      }
    >
      <AlbumDetailContent params={params} />
    </Suspense>
  );
}
