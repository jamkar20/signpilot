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
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5">
      {/* Row 1: title + hash algorithm */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Signing Options</h2>

        <div className="flex items-center gap-2">
          <label htmlFor="hash-algorithm" className="text-xs text-zinc-400">
            Hash
          </label>

          <select
            id="hash-algorithm"
            value={hashAlgorithm}
            onChange={(event) =>
              onHashAlgorithmChange(event.target.value as typeof hashAlgorithm)
            }
            className="w-28 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-200 outline-none focus:border-zinc-600"
          >
            {HASH_ALGORITHMS.map((algorithm) => (
              <option key={algorithm} value={algorithm}>
                {algorithm}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: timestamp toggle + server (fixed height, no layout jump) */}
      <div className="mt-2 flex items-center gap-2.5">
        <label
          className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-zinc-200"
          title="Add an RFC 3161 timestamp to the signature."
        >
          <input
            type="checkbox"
            checked={timestampEnabled}
            onChange={(event) => onTimestampEnabledChange(event.target.checked)}
            className="h-3.5 w-3.5 accent-zinc-200"
          />
          Timestamp
        </label>

        <input
          id="timestamp-url"
          type="url"
          aria-label="Timestamp Server"
          value={timestampUrl}
          disabled={!timestampEnabled}
          onChange={(event) => onTimestampUrlChange(event.target.value)}
          placeholder="http://ts.quovadisglobal.com/eu"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-zinc-600 disabled:cursor-not-allowed disabled:opacity-40"
        />
      </div>
    </section>
  );
}
