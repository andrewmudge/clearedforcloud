"use client";

import { useState } from "react";
import { PlayIcon } from "@/components/ui/Icons";
import type { HostedVideo, Video, YouTubeVideo } from "@/lib/types";

/**
 * Case-study video. Hosted recordings use the native player with
 * preload="none"; YouTube embeds load nothing until the visitor clicks.
 * Either way, page weight and Core Web Vitals are unaffected until playback.
 */
export function VideoFacade({ video }: { video: Video }) {
  return "src" in video ? (
    <HostedPlayer video={video} />
  ) : (
    <YouTubePlayer video={video} />
  );
}

function HostedPlayer({ video }: { video: HostedVideo }) {
  const portrait = video.height > video.width;
  return (
    <figure
      className={
        portrait
          ? "grid items-center gap-6 md:grid-cols-[minmax(0,300px)_1fr] md:gap-10"
          : "grid gap-3"
      }
    >
      <video
        className={`w-full rounded-lg border border-line bg-sunken ${portrait ? "mx-auto max-w-[300px]" : ""}`}
        src={video.src}
        poster={video.poster}
        width={video.width}
        height={video.height}
        controls
        playsInline
        muted
        preload="none"
        aria-label={video.title}
      />
      <figcaption className="text-sm leading-relaxed text-ink-muted">
        <span className="block font-medium text-ink">{video.title}</span>
        {video.durationLabel ? (
          <span className="label-mono mt-1 block">{video.durationLabel}</span>
        ) : null}
        {video.caption ? (
          <span className="mt-2 block">{video.caption}</span>
        ) : null}
      </figcaption>
    </figure>
  );
}

function YouTubePlayer({ video }: { video: YouTubeVideo }) {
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
