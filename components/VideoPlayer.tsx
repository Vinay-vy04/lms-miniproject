"use client";

import { Video } from "lucide-react";

interface VideoPlayerProps {
  url?: string | null;
  title?: string;
}

function getEmbedUrl(url: string): { isYouTube: boolean; embedUrl: string } {
  try {
    const isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
    if (!isYouTube) {
      return { isYouTube: false, embedUrl: url };
    }

    let videoId = "";
    if (url.includes("embed/")) {
      const match = url.match(/embed\/([a-zA-Z0-9_-]+)/);
      if (match) videoId = match[1];
    } else if (url.includes("youtu.be/")) {
      const match = url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
      if (match) videoId = match[1];
    } else if (url.includes("watch?v=")) {
      const match = url.match(/v=([a-zA-Z0-9_-]+)/);
      if (match) videoId = match[1];
    } else if (url.includes("shorts/")) {
      const match = url.match(/shorts\/([a-zA-Z0-9_-]+)/);
      if (match) videoId = match[1];
    }

    if (videoId) {
      return {
        isYouTube: true,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
      };
    }

    return { isYouTube: true, embedUrl: url };
  } catch {
    return { isYouTube: false, embedUrl: url };
  }
}

export default function VideoPlayer({ url, title }: VideoPlayerProps) {
  if (!url) {
    return (
      <div className="w-full aspect-video bg-zinc-900/40 rounded-xl flex flex-col items-center justify-center text-zinc-500 border border-dashed border-white/10">
        <Video className="h-8 w-8 stroke-1 mb-2 text-zinc-600" />
        <p className="text-xs font-mono">No video lecture stream attached</p>
      </div>
    );
  }

  const { isYouTube, embedUrl } = getEmbedUrl(url);

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-white/[0.08]">
      {isYouTube ? (
        <iframe
          src={embedUrl}
          title={title || "Video lecture player"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0"
        />
      ) : (
        <video
          src={url}
          controls
          className="w-full h-full object-contain"
        >
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
}
