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

const timestampServers = [
  {
    id: "certum",
    name: "Certum",
    url: "http://time.certum.pl",
    description: "Certum Timestamp Authority",
  },
  {
    id: "quovadis",
    name: "QuoVadis",
    url: "http://ts.quovadisglobal.com/eu",
    description: "QuoVadis Timestamp Authority",
  },
  {
    id: "custom",
    name: "Custom",
    url: "",
    description: "Use your own timestamp server",
  },
] as const;

type TimestampServerId = (typeof timestampServers)[number]["id"];

function getServerId(url: string): TimestampServerId {
  if (url === "http://time.certum.pl") return "certum";

  if (url === "http://ts.quovadisglobal.com/eu") {
    return "quovadis";
  }

  return "custom";
}

export default function OptionsStep({
  state,
  setState,
}: Props) {
  const selectedServer = getServerId(state.timestampUrl);

  function updateTimestampServer(serverId: TimestampServerId) {
    const server = timestampServers.find(
      (item) => item.id === serverId,
    );

    if (!server) return;

    setState((current) => ({
      ...current,
      timestampUrl: server.url,
    }));
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      {/* Header */}
      <div className="mb-3">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 3
        </p>

        <h2 className="mt-0.5 text-lg font-semibold">
          Signing Options
        </h2>
      </div>

      <div className="space-y-3">
        {/* Hash Algorithm */}
        <div>
          <label className="mb-1 block text-xs text-zinc-400">
            Hash Algorithm
          </label>

          <div className="grid grid-cols-3 gap-1.5">
            {algorithms.map((algorithm) => {
              const active = state.hashAlgorithm === algorithm;

              return (
                <button
                  key={algorithm}
                  type="button"
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      hashAlgorithm: algorithm,
                    }))
                  }
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-blue-500/50 bg-blue-500/10 text-blue-400"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                  }`}
                >
                  {algorithm}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timestamp */}
        <div className="border-t border-zinc-800 pt-3">
          <div className="flex items-center justify-between gap-3">
            <p
              className="text-sm font-medium text-zinc-200"
              title="Add an RFC 3161 timestamp. It helps preserve signature validity after the signing certificate expires."
            >
              Timestamp{" "}
              <span className="text-[11px] font-normal text-zinc-600">
                RFC 3161
              </span>
            </p>

            {/* Switch */}
            <button
              type="button"
              role="switch"
              aria-label="Enable timestamp"
              aria-checked={state.timestampEnabled}
              onClick={() =>
                setState((current) => ({
                  ...current,
                  timestampEnabled: !current.timestampEnabled,
                }))
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 ${
                state.timestampEnabled
                  ? "border-blue-500 bg-blue-500"
                  : "border-zinc-700 bg-zinc-800"
              }`}
            >
              <span
                className={`pointer-events-none absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  state.timestampEnabled
                    ? "translate-x-4"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Timestamp Servers */}
          {state.timestampEnabled && (
            <div className="mt-2.5 space-y-1.5">
              <div className="grid grid-cols-3 gap-1.5">
                {timestampServers.map((server) => {
                  const active = selectedServer === server.id;

                  return (
                    <button
                      key={server.id}
                      type="button"
                      title={server.description}
                      onClick={() =>
                        updateTimestampServer(server.id)
                      }
                      className={`flex min-w-0 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-blue-500/50 bg-blue-500/10 text-blue-400"
                          : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      {server.name}
                      {active && <span>✓</span>}
                    </button>
                  );
                })}
              </div>

              {/* URL: same height for presets (read-only) and custom */}
              <input
                type="url"
                aria-label="Timestamp URL"
                value={state.timestampUrl}
                readOnly={selectedServer !== "custom"}
                onChange={(event) =>
                  setState((current) => ({
                    ...current,
                    timestampUrl: event.target.value,
                  }))
                }
                placeholder="https://timestamp.example.com"
                spellCheck={false}
                className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-xs outline-none transition placeholder:text-zinc-600 focus:border-blue-500/60 ${
                  selectedServer !== "custom"
                    ? "cursor-default text-zinc-500"
                    : "text-zinc-200"
                }`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}