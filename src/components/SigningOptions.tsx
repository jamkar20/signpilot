interface SigningOptionsProps {
  hashAlgorithm: "SHA-256" | "SHA-384" | "SHA-512";
  timestampEnabled: boolean;
  timestampUrl: string;

  onHashAlgorithmChange: (algorithm: "SHA-256" | "SHA-384" | "SHA-512") => void;

  onTimestampEnabledChange: (enabled: boolean) => void;
  onTimestampUrlChange: (url: string) => void;
}

const HASH_ALGORITHMS = ["SHA-256", "SHA-384", "SHA-512"] as const;

export default function SigningOptions({
  hashAlgorithm,
  timestampEnabled,
  timestampUrl,
  onHashAlgorithmChange,
  onTimestampEnabledChange,
  onTimestampUrlChange,
}: SigningOptionsProps) {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
      <h2 className="text-sm font-medium">Signing Options</h2>

      <div className="mt-4 space-y-5">
        {/* Hash Algorithm */}

        <div>
          <label htmlFor="hash-algorithm" className="text-xs text-zinc-400">
            Hash Algorithm
          </label>

          <select
            id="hash-algorithm"
            value={hashAlgorithm}
            onChange={(event) =>
              onHashAlgorithmChange(event.target.value as typeof hashAlgorithm)
            }
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-zinc-600"
          >
            {HASH_ALGORITHMS.map((algorithm) => (
              <option key={algorithm} value={algorithm}>
                {algorithm}
              </option>
            ))}
          </select>
        </div>

        {/* Timestamp */}

        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={timestampEnabled}
              onChange={(event) =>
                onTimestampEnabledChange(event.target.checked)
              }
              className="mt-0.5 h-4 w-4 accent-zinc-200"
            />

            <div>
              <p className="text-sm text-zinc-200">Add Timestamp</p>

              <p className="mt-1 text-xs text-zinc-500">
                Add an RFC 3161 timestamp to the signature.
              </p>
            </div>
          </label>

          {timestampEnabled && (
            <div className="mt-4">
              <label htmlFor="timestamp-url" className="text-xs text-zinc-400">
                Timestamp Server
              </label>

              <input
                id="timestamp-url"
                type="url"
                value={timestampUrl}
                onChange={(event) => onTimestampUrlChange(event.target.value)}
                placeholder="http://ts.quovadisglobal.com/eu"
                className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-zinc-600"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
