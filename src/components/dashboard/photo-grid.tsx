import type { ImpactData } from "@/lib/impact-types";
import { useCopy } from "@/lib/ui-copy";

export const photoUrl = (id: string, width: 400 | 800 | 1600) =>
  `/api/foto/${encodeURIComponent(id)}?w=${width}`;

/** A file name like "khitanan-massal_2026.jpg" read as a caption. */
export const photoCaption = (fileName: string) =>
  fileName
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[_-]+/g, " ")
    .trim();

export function PhotoGrid({ photos }: { photos: ImpactData["documents"] }) {
  const { c, format } = useCopy();
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {photos.map((photo) => {
        const caption = photoCaption(photo.file_name);
        return (
          <li key={photo.document_id} className="min-w-0">
            <a
              href={photoUrl(photo.document_id, 1600)}
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-xl border border-border bg-muted"
            >
              <img
                src={photoUrl(photo.document_id, 400)}
                alt={caption}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="sr-only"> {c("newTab")}</span>
            </a>
            <p className="mt-1.5 truncate text-xs font-medium" title={caption}>
              {caption}
            </p>
            <p className="text-[11px] text-muted-foreground">{format.date(photo.created_at)}</p>
          </li>
        );
      })}
    </ul>
  );
}
