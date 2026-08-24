import { selectCertificate } from "../../lib/tauri";

import type { SigningState } from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
}

export default function CertificateStep({
  state,
  setState,
}: Props) {
  async function handleSelect() {
    const certificate = await selectCertificate();

    if (!certificate) {
      return;
    }

    setState((current) => ({
      ...current,
      certificate,
      certificatePassword: "",
    }));
  }

  const certificateName =
    state.certificate?.split(/[\\/]/).pop();

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      {/* Header */}
      <div className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 2
        </p>

        <h2 className="mt-1 text-lg font-semibold">
          Certificate
        </h2>

        <p className="mt-1 text-xs text-zinc-500">
          Select the code signing certificate.
        </p>
      </div>

      {/* Certificate */}
      <button
        type="button"
        onClick={handleSelect}
        className="flex w-full items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-left transition hover:border-zinc-700 hover:bg-zinc-900"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-sm">
          📄
        </div>

        {state.certificate ? (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-zinc-200">
              {certificateName}
            </p>

            <p className="mt-0.5 truncate text-xs text-zinc-600">
              {state.certificate}
            </p>
          </div>
        ) : (
          <div className="flex-1">
            <p className="text-sm font-medium text-zinc-200">
              Select Certificate
            </p>

            <p className="mt-0.5 text-xs text-zinc-600">
              PFX or P12
            </p>
          </div>
        )}

        <span className="shrink-0 text-xs text-zinc-500">
          {state.certificate ? "Change" : "Browse"}
        </span>
      </button>

      {/* Password */}
      {state.certificate && (
        <div className="mt-4">
          <label className="text-xs text-zinc-400">
            Certificate Password
          </label>

          <input
            type="password"
            value={state.certificatePassword}
            onChange={(event) =>
              setState((current) => ({
                ...current,
                certificatePassword: event.target.value,
              }))
            }
            placeholder="Enter password"
            className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
          />
        </div>
      )}
    </div>
  );
}