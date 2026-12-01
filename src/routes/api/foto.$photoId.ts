import { createFileRoute } from "@tanstack/react-router";
import { loadDocumentationPhoto } from "@/lib/impact-data";

const WIDTHS = [400, 800, 1600];

/** Serves program photos from the private Drive folder, through the service account. */
export const Route = createFileRoute("/api/foto/$photoId")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const asked = Number(new URL(request.url).searchParams.get("w") ?? 800);
        const width = WIDTHS.find((size) => size >= asked) ?? 1600;
        if (!/^[A-Za-z0-9_-]{10,200}$/.test(params.photoId)) {
          return new Response("Not found", { status: 404 });
        }
        try {
          const upstream = await loadDocumentationPhoto(params.photoId, width);
          if (!upstream?.body) return new Response("Not found", { status: 404 });
          return new Response(upstream.body, {
            headers: {
              "Content-Type": upstream.headers.get("Content-Type") ?? "image/jpeg",
              "Cache-Control": "public, max-age=3600",
              "Netlify-CDN-Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
              "X-Content-Type-Options": "nosniff",
            },
          });
        } catch (error) {
          console.error("[foto] failed", error);
          return new Response("Unavailable", { status: 502 });
        }
      },
    },
  },
});
