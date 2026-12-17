"use client";

import { useState } from "react";
import { PlayIcon } from "@/components/ui/Icons";
import type { Video } from "@/lib/types";

/**
 * Click-to-load video. Nothing from YouTube loads until the visitor asks,
 * which keeps page weight, privacy, and Core Web Vitals clean.
 */
export function VideoFacade({ video }: { video: Video }) {
  const [active, setActive] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg border border-line bg-sunken">
      {active ? (
        <iframe
          className="absolute inset-0 size-full"
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-3 text-ink"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-ink text-paper transition-transform group-hover:scale-105">
            <PlayIcon className="ml-1 size-7" />
          </span>
          <span className="font-medium">Play: {video.title}</span>
          {video.durationLabel ? (
            <span className="label-mono">{video.durationLabel}</span>
          ) : null}
        </button>
      )}
    </div>
  );
}
