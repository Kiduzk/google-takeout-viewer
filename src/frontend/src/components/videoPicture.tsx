import { useState, type ReactNode } from "react";

const getVideoId = (url: string | null) => {
  if (!url || !URL.canParse(url)) return null;
  const id = new URL(url).searchParams.get("v");
  return id && /^[\w-]{11}$/.test(id) ? id : null;
};

/** A video's picture from YouTube, or the fallback when it has none. */
export const VideoPicture = ({ url, fallback }: { url: string | null; fallback: ReactNode }) => {
  const [isMissing, setIsMissing] = useState(false);
  const id = getVideoId(url);
  if (!id || isMissing) return fallback;
  return (
    <img
      src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}
      alt="Video"
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setIsMissing(true)}
      // For removed videos, YouTube sends a small gray picture instead of an error
      onLoad={(e) => e.currentTarget.naturalWidth <= 120 && setIsMissing(true)}
      className="aspect-video w-20 shrink-0 rounded-[7px] bg-hover object-cover sm:w-26"
    />
  );
};
