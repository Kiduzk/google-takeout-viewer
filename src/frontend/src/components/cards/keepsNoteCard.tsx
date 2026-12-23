import { useState, useEffect } from "react";
import { formatDate } from "../../format";
import { Pin, X } from "lucide-react";
import type { KeepEntry } from "../../types";

// The colors a note can have in Keep. They are blended into the card color below.
const KEEP_COLORS: Record<string, string> = {
  RED: "#f28b82",
  ORANGE: "#fbbc04",
  YELLOW: "#fff475",
  GREEN: "#a8e05f",
  TEAL: "#3fe0c5",
  BLUE: "#7fd3f7",
  CERULEAN: "#6f9ff5",
  PURPLE: "#b98af5",
  PINK: "#f79ac8",
  BROWN: "#c9a27c",
  GRAY: "#a9b0b6",
};

const getColorStyle = (color: string, darkMode: boolean) => {
  const keepColor = KEEP_COLORS[color];
  if (!keepColor) return undefined;
  const blend = (percent: number) =>
    `color-mix(in oklab, ${keepColor} ${percent}%, ${darkMode ? "#1f2937" : "#ffffff"})`;
  return {
    backgroundColor: blend(darkMode ? 26 : 40),
    borderColor: blend(darkMode ? 42 : 70),
  };
};

export const KeepNoteCard = ({
  note,
  darkMode,
}: {
  note: KeepEntry;
  darkMode: boolean;
}) => {
  const colorStyle = getColorStyle(note.color, darkMode);
  const list: { checked: boolean; text: string }[] =
    typeof note.listContent === "string"
      ? JSON.parse(note.listContent)
      : (note.listContent ?? []);
  const preview =
    note.textContent ||
    list.map((item) => `${item.checked ? "☑" : "☐"} ${item.text}`).join("\n");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const openModal = () => {
    setIsAnimating(true);
    setIsModalOpen(true);
    // Prevent scrolling when modal is open
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setIsAnimating(true);
    setIsModalOpen(false);
    // Re-enable scrolling when modal is closed
    setTimeout(() => {
      document.body.style.overflow = "auto";
    }, 300); // Match the duration of the closing animation
  };

  useEffect(() => {
    if (isAnimating) {
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isAnimating]);

  // Prevent click events on the modal from closing it when clicking the content
  const handleModalContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      <div
        onClick={openModal}
        style={colorStyle}
        className={`p-4 rounded-lg border shadow-sm cursor-pointer transition-all hover:shadow-md ${
          darkMode
            ? "bg-gray-800 border-gray-700 hover:bg-gray-750"
            : "bg-white border-gray-200 hover:bg-gray-50"
        }`}
      >
        <div className="space-y-2">
          {note.isPinned && (
            <Pin
              size={16}
              aria-label="Pinned"
              className={`float-right ${darkMode ? "text-gray-200" : "text-gray-700"}`}
            />
          )}
          {note.title && (
            <h3
              className={`font-medium text-lg ${
                darkMode ? "text-gray-100" : "text-gray-800"
              }`}
            >
              {note.title}
            </h3>
          )}
          {preview && (
            <p
              className={`text-sm whitespace-pre-line line-clamp-5 ${
                darkMode ? "text-gray-300" : "text-gray-600"
              }`}
            >
              {preview}
            </p>
          )}
          <div
            className={`text-xs ${
              darkMode ? "text-gray-300" : "text-gray-600"
            }`}
          >
            {formatDate(new Date(note.createdTimestampUsec).toISOString())}
          </div>
        </div>
      </div>

      {/* Modal Overlay with Blur Effect */}
      <div
        className={`fixed inset-0 z-50 backdrop-blur-sm transition-all duration-300 ${
          isModalOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        } ${darkMode ? "bg-gray-900/50" : "bg-gray-200/50"}`}
        onClick={closeModal}
      >
        {/* Modal Container */}
        <div className="flex items-center justify-center min-h-screen p-4">
          {/* Modal Card */}
          <div
            className={`relative max-w-2xl w-full max-h-[90vh] rounded-xl shadow-xl transform transition-all duration-300 ${
              isModalOpen && !isAnimating
                ? "scale-100 opacity-100 translate-y-0"
                : isAnimating && isModalOpen
                  ? "scale-110 opacity-0 translate-y-4"
                  : "scale-95 opacity-0 translate-y-4"
            } ${darkMode ? "bg-gray-800" : "bg-white"}`}
            style={colorStyle}
            onClick={handleModalContentClick}
          >
            {/* Close button */}
            <button
              onClick={closeModal}
              className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
                darkMode
                  ? "text-gray-300 hover:bg-gray-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <X size={20} />
            </button>

            {/* Modal content */}
            <div className="p-6 overflow-y-auto max-h-[90vh]">
              {note.title && (
                <h2
                  className={`text-2xl font-bold mb-4 ${
                    darkMode ? "text-gray-100" : "text-gray-800"
                  }`}
                >
                  {note.title}
                </h2>
              )}

              {note.textContent && (
                <div
                  className={`whitespace-pre-wrap mb-4 ${
                    darkMode ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  {note.textContent}
                </div>
              )}

              {list.length > 0 && (
                <div className="mt-4">
                  <h3
                    className={`text-lg font-medium mb-2 ${
                      darkMode ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    List Items
                  </h3>
                  <ul
                    className={`space-y-1 ${
                      darkMode ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    {list.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span>{item.checked ? "☑" : "☐"}</span>
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div
                className={`mt-6 text-sm ${
                  darkMode ? "text-gray-300" : "text-gray-600"
                }`}
              >
                Created:{" "}
                {formatDate(new Date(note.createdTimestampUsec).toISOString())}
                {note.createdTimestampUsec !== note.userEditedTimestampUsec && (
                  <div>
                    Edited:{" "}
                    {formatDate(
                      new Date(note.userEditedTimestampUsec).toISOString()
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
