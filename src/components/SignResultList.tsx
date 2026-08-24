import type { SignResult } from "../lib/tauri";

interface SignResultListProps {
  results: SignResult[];
}

export default function SignResultList({
  results,
}: SignResultListProps) {
  if (results.length === 0) {
    return null;
  }

  const successCount = results.filter(
    (result) => result.success
  ).length;

  const allSuccessful =
    successCount === results.length;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">

      <div className="mb-4">
        <h2 className="text-sm font-medium">
          Signing Result
        </h2>

        <p
          className={`mt-1 text-sm ${
            allSuccessful
              ? "text-green-400"
              : "text-yellow-400"
          }`}
        >
          {successCount} of {results.length} files
          signed successfully.
        </p>
      </div>

      <div className="space-y-2">
        {results.map((result) => {
          const fileName = result.file.split(/[\\/]/).pop();

          return (
            <div
              key={result.file}
              className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className={
                    result.success
                      ? "text-green-400"
                      : "text-red-400"
                  }
                >
                  {result.success ? "✓" : "✕"}
                </span>

                <span className="min-w-0 flex-1 truncate text-sm">
                  {fileName}
                </span>
              </div>

              {!result.success && result.message && (
                <p className="mt-2 break-words text-xs text-red-400">
                  {result.message}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}