/** Shown until something has been parsed. */
export const Welcome = ({ darkMode }: { darkMode: boolean }) => {
  const code = `block mt-2 px-4 py-3 rounded-lg border overflow-x-auto ${
    darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
  }`;
  return (
    <div className={`content-container ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
      <div className="max-w-xl mx-auto py-12">
        <h2
          className={`text-2xl font-bold ${darkMode ? "text-gray-100" : "text-gray-900"}`}
        >
          No data yet
        </h2>
        <ol className="mt-6 space-y-6 list-decimal pl-5">
          <li>
            Download your data from{" "}
            <a
              href="https://takeout.google.com"
              target="_blank"
              rel="noreferrer"
              className={`font-medium underline ${darkMode ? "text-blue-400" : "text-blue-600"}`}
            >
              Google Takeout
            </a>
            .
          </li>
          <li>
            Run this in a terminal, with the path to your file:
            <code className={code}>takeout-viewer parse /path/to/takeout.zip</code>
          </li>
          <li>Refresh this page.</li>
        </ol>
      </div>
    </div>
  );
};
