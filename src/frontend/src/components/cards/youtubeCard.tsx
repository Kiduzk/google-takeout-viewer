import { Globe, Play, Search } from "lucide-react";
import type { YoutubeVideo } from "../../types";
import { formatTime } from "../../format";

const KINDS = {
  "youtube-watch": { icon: Play, prefix: "Watched ", link: "View on YouTube" },
  "youtube-search": {
    icon: Search,
    prefix: "Searched for ",
    link: "View on YouTube",
  },
  other: { icon: Globe, prefix: "", link: "Open link" },
};

/** The tab already says what these are. Removed videos have no link, only a sentence. */
const getTitle = ({ title, titleUrl }: YoutubeVideo, prefix: string) =>
  titleUrl && title.startsWith(prefix) ? title.slice(prefix.length) : title;

export const YouTubeCard = ({
  video,
  repeats,
  kind,
  darkMode,
}: {
  video: YoutubeVideo;
  repeats: number;
  kind: keyof typeof KINDS;
  darkMode: boolean;
}) => {
  const { icon: Icon, prefix, link } = KINDS[kind];
  return (
    <div
      className={`border rounded-xl p-6 hover:shadow-lg transition-all duration-200 hover:border-gray-300 ${
        darkMode
          ? "bg-gray-800 border-gray-700 hover:border-gray-600"
          : "bg-white border-gray-200"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-lg ${
            darkMode ? "bg-red-900/30" : "bg-red-100"
          }`}
        >
          <Icon className="text-red-600" size={24} />
        </div>
        <div className="min-w-0 flex-1">
          <h3
            className={`font-semibold text-lg mb-2 line-clamp-2 ${
              darkMode ? "text-gray-100" : "text-gray-900"
            }`}
          >
            {getTitle(video, prefix)}
          </h3>

          <div className="flex items-center justify-between gap-4">
            <span
              className={`text-sm ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {video.channel && `${video.channel}, `}
              {formatTime(video.time)}
              {repeats > 1 && (
                <span
                  className={`ml-3 px-2 py-0.5 rounded-full font-medium ${
                    darkMode
                      ? "bg-gray-700 text-gray-200"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {repeats} times
                </span>
              )}
            </span>
            {video.titleUrl && (
              <a
                href={video.titleUrl}
                target="_blank"
                className="shrink-0 text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                {link}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
