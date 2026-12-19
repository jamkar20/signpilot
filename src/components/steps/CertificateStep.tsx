import { useEffect, useState } from "react";
import { selectCertificate } from "../../lib/tauri";
import type { SigningState } from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
}

interface CertificateHistoryItem {
  thumbprint: string;
  store: string;
  machineStore: boolean;
  lastUsed: number;
}

const HISTORY_KEY = "signing_certificate_history";
const MAX_HISTORY = 10;

function getCertificateHistory(): CertificateHistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveCertificateHistory(
  item: CertificateHistoryItem,
): CertificateHistoryItem[] {
  const history = getCertificateHistory();

  const updated = [
    item,
    ...history.filter(
      (x) =>
        !(
          x.thumbprint.toLowerCase() === item.thumbprint.toLowerCase() &&
          x.store === item.store &&
          x.machineStore === item.machineStore
        ),
    ),
  ].slice(0, MAX_HISTORY);

  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));

  return updated;
}

export default function CertificateStep({ state, setState }: Props) {
  const [history, setHistory] = useState<CertificateHistoryItem[]>(
    getCertificateHistory,
  );

  const [selectedHistory, setSelectedHistory] = useState("");

  useEffect(() => {
    if (state.certificateThumbprint || history.length === 0) return;

    const latest = history[0];

    setState((current) => ({
      ...current,
      certificateSource: "store",
      certificateThumbprint: latest.thumbprint,
      certificateStore: latest.store,
      certificateMachineStore: latest.machineStore,
    }));

    setSelectedHistory(
      `${latest.thumbprint}:${latest.store}:${latest.machineStore}`,
    );
  }, []);

  async function handleSelect() {
    const certificate = await selectCertificate();

    if (!certificate) return;

    setState((current) => ({
      ...current,
      certificate,
      certificatePassword: "",
    }));
  }

  const certificateName = state.certificate?.split(/[\\/]/).pop();

  function updateField<K extends keyof SigningState>(
    key: K,
    value: SigningState[K],
  ) {
    setState((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateHistory(
    thumbprint: string,
    store: string,
    machineStore: boolean,
  ) {
    const item: CertificateHistoryItem = {
      thumbprint,
      store,
      machineStore,
      lastUsed: Date.now(),
    };

    setHistory(saveCertificateHistory(item));
    setSelectedHistory(
      `${thumbprint}:${store}:${machineStore}`,
    );
  }

  function handleThumbprintChange(value: string) {
    const thumbprint = value.replace(/[^a-fA-F0-9]/g, "");

    updateField("certificateThumbprint", thumbprint);

    if (thumbprint.length === 40) {
      updateHistory(
        thumbprint,
        state.certificateStore,
        state.certificateMachineStore,
      );
    }
  }

  function handleHistorySelect(value: string) {
    setSelectedHistory(value);

    if (!value) return;

    const item = history.find(
      (x) =>
        `${x.thumbprint}:${x.store}:${x.machineStore}` === value,
    );

    if (!item) return;

    setState((current) => ({
      ...current,
      certificateSource: "store",
      certificateThumbprint: item.thumbprint,
      certificateStore: item.store,
      certificateMachineStore: item.machineStore,
    }));

    updateHistory(item.thumbprint, item.store, item.machineStore);
  }

  function deleteHistory(
    item: CertificateHistoryItem,
  ) {
    const updated = history.filter(
      (x) =>
        !(
          x.thumbprint === item.thumbprint &&
          x.store === item.store &&
          x.machineStore === item.machineStore
        ),
    );

    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    setHistory(updated);

    if (
      selectedHistory ===
      `${item.thumbprint}:${item.store}:${item.machineStore}`
    ) {
      setSelectedHistory("");
    }
  }

  function handleStoreChange(store: string) {
    updateField("certificateStore", store);

    if (state.certificateThumbprint.length === 40) {
      updateHistory(
        state.certificateThumbprint,
        store,
        state.certificateMachineStore,
      );
    }
  }

  function handleMachineStoreChange(machineStore: boolean) {
    updateField("certificateMachineStore", machineStore);

    if (state.certificateThumbprint.length === 40) {
      updateHistory(
        state.certificateThumbprint,
        state.certificateStore,
        machineStore,
      );
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="mb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 2
        </p>

        <h2 className="mt-1 text-lg font-semibold">Certificate</h2>

        <p className="mt-1 text-xs text-zinc-500">
          Select your code signing certificate.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-950 p-1">
        <button
          type="button"
          onClick={() => updateField("certificateSource", "file")}
          className={`rounded-lg px-3 py-2 text-sm transition ${
            state.certificateSource === "file"
              ? "bg-zinc-800 text-white"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          PFX / P12 File
        </button>

        <button
          type="button"
          onClick={() => updateField("certificateSource", "store")}
          className={`rounded-lg px-3 py-2 text-sm transition ${
            state.certificateSource === "store"
              ? "bg-zinc-800 text-white"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          Certificate Store
        </button>
      </div>

      {state.certificateSource === "file" ? (
        <>
          <button
            type="button"
            onClick={handleSelect}
            className="mt-4 flex w-full items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-left transition hover:border-zinc-700"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800">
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

          {state.certificate && (
            <div className="mt-4">
              <label className="text-xs text-zinc-400">
                Certificate Password
              </label>

              <input
                type="password"
                value={state.certificatePassword}
                onChange={(event) =>
                  updateField("certificatePassword", event.target.value)
                }
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
              />
            </div>
          )}
        </>
      ) : (
        <div className="mt-3 space-y-2.5">
          {history.length > 0 && (
            <div>
              <label className="text-xs text-zinc-400">Recent</label>

              <div className="mt-1 flex gap-1.5">
                <select
                  value={selectedHistory}
                  onChange={(event) => handleHistorySelect(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-xs outline-none focus:border-zinc-600"
                >
                  <option value="">Select from history...</option>

                  {history.map((item) => {
                    const key = `${item.thumbprint}:${item.store}:${item.machineStore}`;

                    return (
                      <option key={key} value={key}>
                        {item.thumbprint.slice(0, 12)}… · {item.store} ·{" "}
                        {item.machineStore ? "Machine" : "User"}
                      </option>
                    );
                  })}
                </select>

                <button
                  type="button"
                  disabled={!selectedHistory}
                  onClick={() => {
                    const item = history.find(
                      (x) =>
                        `${x.thumbprint}:${x.store}:${x.machineStore}` ===
                        selectedHistory,
                    );
                    if (item) deleteHistory(item);
                  }}
                  className="shrink-0 rounded-lg border border-zinc-800 px-2.5 text-xs text-zinc-500 transition hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-zinc-500"
                  title="Remove selected from history"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="text-xs text-zinc-400">
              Thumbprint (SHA-1)
            </label>

            <input
              type="text"
              value={state.certificateThumbprint}
              onChange={(event) => handleThumbprintChange(event.target.value)}
              placeholder="40-character thumbprint"
              spellCheck={false}
              className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 font-mono text-xs outline-none placeholder:text-zinc-600 focus:border-zinc-600"
            />
          </div>

          <div className="grid grid-cols-[1fr_auto] items-end gap-2">
            <div>
              <label className="text-xs text-zinc-400">Store</label>

              <select
                value={state.certificateStore}
                onChange={(event) => handleStoreChange(event.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs outline-none focus:border-zinc-600"
              >
                <option value="My">Personal (My)</option>
                <option value="WebHosting">Web Hosting</option>
              </select>
            </div>

            <label className="flex h-[30px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-400">
              <input
                type="checkbox"
                checked={state.certificateMachineStore}
                onChange={(event) =>
                  handleMachineStoreChange(event.target.checked)
                }
                className="accent-blue-500"
              />
              Local Machine
            </label>
          </div>

          <p className="text-[11px] leading-snug text-zinc-600">
            <span className="text-blue-400">ℹ</span> Certificate must be in the
            Windows Certificate Store with access to its private key.
          </p>
        </div>
      )}
    </div>
  );
}