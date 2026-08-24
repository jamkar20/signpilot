import type { HashAlgorithm, SigningState } from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
}

const algorithms: HashAlgorithm[] = ["SHA-256", "SHA-384", "SHA-512"];

export default function OptionsStep({ state, setState }: Props) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 3
        </p>

        <h2 className="mt-1 text-xl font-semibold">Signing Options</h2>

        <p className="mt-1 text-sm text-zinc-500">
          Configure how the files should be signed.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="text-xs text-zinc-400">Hash Algorithm</label>

          <select
            value={state.hashAlgorithm}
            onChange={(event) =>
              setState((current) => ({
                ...current,
                hashAlgorithm: event.target.value as HashAlgorithm,
              }))
            }
            className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none focus:border-zinc-600"
          >
            {algorithms.map((algorithm) => (
              <option key={algorithm} value={algorithm}>
                {algorithm}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <label className="flex cursor-pointer gap-3">
            <input
              type="checkbox"
              checked={state.timestampEnabled}
              onChange={(event) =>
                setState((current) => ({
                  ...current,
                  timestampEnabled: event.target.checked,
                }))
              }
              className="mt-1 h-4 w-4"
            />

            <div>
              <p className="text-sm font-medium">Add Timestamp</p>

              <p className="mt-1 text-xs text-zinc-500">
                Add an RFC 3161 timestamp to the signature.
              </p>
            </div>
          </label>

          {state.timestampEnabled && (
            <div className="mt-4">
              <label className="text-xs text-zinc-400">Timestamp Server</label>

              <input
                type="url"
                value={state.timestampUrl}
                onChange={(event) =>
                  setState((current) => ({
                    ...current,
                    timestampUrl: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none focus:border-zinc-600"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
