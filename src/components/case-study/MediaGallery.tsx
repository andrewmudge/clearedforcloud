import Image from "next/image";
import type { Screenshot } from "@/lib/types";

/** Screenshots in a neutral frame. Images are pre-optimized (WebP) at authoring time. */
export function MediaGallery({ screenshots }: { screenshots: Screenshot[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {screenshots.map((s, i) => (
        <figure
          key={s.src}
          // With an odd count, the first screenshot spans both columns so the grid stays even.
          className={`overflow-hidden rounded-lg border border-line bg-surface ${
            i === 0 && screenshots.length % 2 === 1 ? "md:col-span-2" : ""
          }`}
        >
          <div
            className="flex items-center gap-1.5 border-b border-line bg-sunken px-3 py-2"
            aria-hidden="true"
          >
            <span className="size-2 rounded-full bg-line-strong" />
            <span className="size-2 rounded-full bg-line-strong" />
            <span className="size-2 rounded-full bg-line-strong" />
          </div>
          <Image
            src={s.src}
            alt={s.alt}
            width={s.width}
            height={s.height}
            className="h-auto w-full"
          />
          {s.caption ? (
            <figcaption className="px-4 py-3 text-sm text-ink-muted">
              {s.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
