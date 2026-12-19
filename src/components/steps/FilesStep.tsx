import {
  selectFiles,
  type SignResult,
} from "../../lib/tauri";

import type { SigningState } from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
  results: SignResult[];
  signing: boolean;
  signError: string | null;
  onSignMore: () => void;
}

export default function FilesStep({
  state,
  setState,
  results,
  signing,
  signError,
  onSignMore,
}: Props) {
  async function handleAddFiles() {
    const selected = await selectFiles();

    if (!selected.length) {
      return;
    }

    setState((current) => ({
      ...current,
      files: [
        ...new Set([
          ...current.files,
          ...selected,
        ]),
      ],
    }));
  }

  function handleRemove(file: string) {
    setState((current) => ({
      ...current,
      files: current.files.filter(
        (item) => item !== file
      ),
    }));
  }

  // Signing
  if (signing) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-200" />

          <div className="min-w-0">
            <h2 className="text-lg font-semibold">
              Signing Files
            </h2>

            <p className="mt-0.5 text-xs text-zinc-500">
              Please wait while SignTool processes your files.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Results
  if (results.length > 0) {
    const successCount = results.filter(
      (result) => result.success
    ).length;

    const allSuccessful =
      successCount === results.length;

    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
        {/* Result Header */}
        <div className="flex items-center gap-3">
          <div
            className={[
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm",
              allSuccessful
                ? "bg-green-500/10 text-green-400"
                : "bg-yellow-500/10 text-yellow-400",
            ].join(" ")}
          >
            {allSuccessful ? "✓" : "!"}
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-semibold">
              {allSuccessful
                ? "Signing Completed"
                : "Completed with Errors"}
            </h2>

            <p className="text-xs text-zinc-500">
              {successCount} of {results.length} files
              signed successfully
            </p>
          </div>
        </div>

        {/* Results */}
        <div className="mt-4 max-h-48 space-y-1.5 overflow-y-auto">
          {results.map((result) => {
            const fileName =
              result.file.split(/[\\/]/).pop();

            return (
              <div
                key={result.file}
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={
                      result.success
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {result.success ? "✓" : "✕"}
                  </span>

                  <span className="min-w-0 flex-1 truncate text-xs">
                    {fileName}
                  </span>
                </div>

                {!result.success &&
                  result.message && (
                    <p className="mt-1 truncate pl-5 text-[11px] text-red-400">
                      {result.message}
                    </p>
                  )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onSignMore}
          className="mt-4 w-full rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-white"
        >
          Sign More Files
        </button>
      </div>
    );
  }

  // Error
  if (signError) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-zinc-900 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-sm text-red-400">
            ✕
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-semibold">
              Signing Failed
            </h2>

            <p className="mt-1 break-words text-xs text-red-400">
              {signError}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSignMore}
          className="mt-4 w-full rounded-lg border border-zinc-700 px-4 py-2.5 text-sm transition hover:bg-zinc-800"
        >
          Back to Files
        </button>
      </div>
    );
  }

  // File Selection
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Step 4
          </p>

          <h2 className="mt-1 text-lg font-semibold">
            Files
          </h2>

          <p className="mt-0.5 text-xs text-zinc-500">
            Select files to sign.
          </p>
        </div>

        <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs text-zinc-400">
          {state.files.length}
        </span>
      </div>

      {/* Files */}
      {state.files.length > 0 ? (
        <div className="max-h-52 space-y-1.5 overflow-y-auto">
          {state.files.map((file) => {
            const fileName =
              file.split(/[\\/]/).pop();

            return (
              <div
                key={file}
                className="group flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-zinc-300">
                    {fileName}
                  </p>

                  <p className="truncate text-[11px] text-zinc-600">
                    {file}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleRemove(file)
                  }
                  className="shrink-0 text-xs text-zinc-600 opacity-0 transition group-hover:opacity-100 hover:text-red-400"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-zinc-800 py-8 text-center">
          <p className="text-sm text-zinc-500">
            No files selected
          </p>
        </div>
      )}

      {/* Add Files */}
      <button
        type="button"
        onClick={handleAddFiles}
        className="mt-3 w-full rounded-lg border border-zinc-700 px-4 py-2.5 text-sm transition hover:bg-zinc-800"
      >
        + Add Files
      </button>
    </div>
  );
}