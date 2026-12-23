/** Shown until something has been parsed. */
export const Welcome = () => (
  <main className="mx-auto max-w-xl px-5 py-20">
    <h1 className="text-3xl font-semibold tracking-tight">No data yet</h1>
    <ol className="mt-6 list-decimal space-y-5 pl-5">
      <li>
        Download your data from{" "}
        <a
          href="https://takeout.google.com"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-accent underline"
        >
          Google Takeout
        </a>
        .
      </li>
      <li>
        Run this in a terminal, with the path to your file:
        <code className="mt-2 block overflow-x-auto rounded-lg bg-hover px-4 py-3">
          takeout-viewer parse /path/to/takeout.zip
        </code>
      </li>
      <li>Refresh this page.</li>
    </ol>
  </main>
);
