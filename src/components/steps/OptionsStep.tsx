import type {
  HashAlgorithm,
  SigningState,
} from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
}

const algorithms: HashAlgorithm[] = [
  "SHA-256",
  "SHA-384",
  "SHA-512",
];

export default function OptionsStep({
  state,
  setState,
}: Props) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      {/* Header */}
      <div className="mb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 3
        </p>

        <h2 className="mt-1 text-lg font-semibold">
          Signing Options
        </h2>

        <p className="mt-1 text-xs text-zinc-500">
          Configure signing parameters.
        </p>
      </div>

      <div className="space-y-4">
        {/* Hash Algorithm */}
        <div className="flex items-center gap-4">
          <label className="w-32 shrink-0 text-xs text-zinc-400">
            Hash Algorithm
          </label>

          <select
            value={state.hashAlgorithm}
            onChange={(event) =>
              setState((current) => ({
                ...current,
                hashAlgorithm:
                  event.target.value as HashAlgorithm,
              }))
            }
            className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none transition focus:border-zinc-600"
          >
            {algorithms.map((algorithm) => (
              <option
                key={algorithm}
                value={algorithm}
              >
                {algorithm}
              </option>
            ))}
          </select>
        </div>

        {/* Timestamp */}
        <div className="border-t border-zinc-800 pt-4">
          <label className="flex cursor-pointer items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Timestamp
              </p>

              <p className="mt-0.5 text-xs text-zinc-500">
                Add an RFC 3161 timestamp.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={state.timestampEnabled}
              onClick={() =>
                setState((current) => ({
                  ...current,
                  timestampEnabled:
                    !current.timestampEnabled,
                }))
              }
              className={[
                "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                state.timestampEnabled
                  ? "bg-zinc-200"
                  : "bg-zinc-700",
              ].join(" ")}
            >
              <span
                className={[
                  "absolute top-0.5 h-4 w-4 rounded-full transition-transform",
                  state.timestampEnabled
                    ? "translate-x-4 bg-zinc-900"
                    : "translate-x-0.5 bg-zinc-400",
                ].join(" ")}
              />
            </button>
          </label>

          {state.timestampEnabled && (
            <div className="mt-3">
              <label className="text-xs text-zinc-400">
                Timestamp Server
              </label>

              <input
                type="url"
                value={state.timestampUrl}
                onChange={(event) =>
                  setState((current) => ({
                    ...current,
                    timestampUrl:
                      event.target.value,
                  }))
                }
                placeholder="http://ts.quovadisglobal.com/eu"
                className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none transition placeholder:text-zinc-600 focus:border-zinc-600"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}