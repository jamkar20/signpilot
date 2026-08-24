import {
  selectFiles,
  type SignResult,
} from "../../lib/tauri";

import type { SigningState } from "../../types/signing";

interface Props {
  state: SigningState;

  setState: React.Dispatch<
    React.SetStateAction<SigningState>
  >;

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

    if (selected.length === 0) {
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

  // --------------------------------
  // Signing
  // --------------------------------

  if (signing) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="mb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Signing
          </p>

          <h2 className="mt-1 text-xl font-semibold">
            Signing Files
          </h2>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-200" />

          <div>
            <p className="text-sm font-medium">
              Signing files...
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              Please wait while SignTool processes your files.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------
  // Result
  // --------------------------------

  if (results.length > 0) {
    const successCount = results.filter(
      (result) => result.success
    ).length;

    const failedCount =
      results.length - successCount;

    const allSuccessful =
      failedCount === 0;

    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

        <div className="text-center">
          <div
            className={[
              "mx-auto flex h-12 w-12 items-center justify-center rounded-full text-xl",
              allSuccessful
                ? "bg-green-500/10 text-green-400"
                : "bg-yellow-500/10 text-yellow-400",
            ].join(" ")}
          >
            {allSuccessful ? "✓" : "!"}
          </div>

          <h2 className="mt-4 text-xl font-semibold">
            {allSuccessful
              ? "Signing Completed"
              : "Signing Completed with Errors"}
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            {successCount} of {results.length} files
            signed successfully.
          </p>
        </div>

        <div className="mt-6 space-y-2">
          {results.map((result) => {
            const fileName =
              result.file.split(/[\\/]/).pop();

            return (
              <div
                key={result.file}
                className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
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

                {!result.success &&
                  result.message && (
                    <p className="mt-2 break-words text-xs text-red-400">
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
          className="mt-6 w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-900 transition hover:bg-white"
        >
          Sign More Files
        </button>
      </div>
    );
  }

  // --------------------------------
  // Error
  // --------------------------------

  if (signError) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-zinc-900 p-6">

        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-xl text-red-400">
            ✕
          </div>

          <h2 className="mt-4 text-xl font-semibold">
            Signing Failed
          </h2>

          <p className="mt-3 break-words text-sm text-red-400">
            {signError}
          </p>
        </div>

        <button
          type="button"
          onClick={onSignMore}
          className="mt-6 w-full rounded-xl border border-zinc-700 px-4 py-3 text-sm transition hover:bg-zinc-800"
        >
          Back to Files
        </button>
      </div>
    );
  }

  // --------------------------------
  // File Selection
  // --------------------------------

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

      <div className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Step 4
          </p>

          <h2 className="mt-1 text-xl font-semibold">
            Files
          </h2>

          <p className="mt-1 text-sm text-zinc-500">
            Select the files you want to sign.
          </p>
        </div>

        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
          {state.files.length} selected
        </span>
      </div>

      {state.files.length > 0 && (
        <div className="space-y-2">
          {state.files.map((file) => {
            const fileName =
              file.split(/[\\/]/).pop();

            return (
              <div
                key={file}
                className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">
                    {fileName}
                  </p>

                  <p className="truncate text-xs text-zinc-600">
                    {file}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleRemove(file)
                  }
                  className="text-zinc-500 transition hover:text-red-400"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={handleAddFiles}
        className="mt-4 w-full rounded-xl border border-zinc-700 px-4 py-3 text-sm transition hover:bg-zinc-800"
      >
        + Add Files
      </button>
    </div>
  );
}