import { useEffect, useState } from "react";

import { detectSignTool, type SignToolInfo } from "../../lib/tauri";

import type { SigningState } from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
}

export default function SignToolStep({ state, setState }: Props) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    detectSignTool()
      .then((info: SignToolInfo) => {
        setState((current) => ({
          ...current,
          signTool: info.found ? info.path : null,
        }));
      })
      .catch(() => {
        setState((current) => ({
          ...current,
          signTool: null,
        }));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [setState]);

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 1
        </p>

        <h2 className="mt-1 text-xl font-semibold">SignTool</h2>

        <p className="mt-1 text-sm text-zinc-500">
          Detecting the Windows SDK SignTool installation.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-200" />

          <span className="text-sm text-zinc-400">Detecting SignTool...</span>
        </div>
      ) : state.signTool ? (
        <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10 text-green-400">
              ✓
            </span>

            <div>
              <p className="text-sm font-medium text-green-400">
                SignTool found
              </p>

              <p className="mt-1 break-all text-xs text-zinc-500">
                {state.signTool}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              !
            </span>

            <div>
              <p className="text-sm font-medium text-red-400">
                SignTool not found
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Please install the Windows SDK containing SignTool.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
