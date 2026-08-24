import { selectCertificate } from "../../lib/tauri";

import type { SigningState } from "../../types/signing";

interface Props {
  state: SigningState;
  setState: React.Dispatch<React.SetStateAction<SigningState>>;
}

export default function CertificateStep({ state, setState }: Props) {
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

  const certificateName = state.certificate?.split(/[\\/]/).pop();

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Step 2
        </p>

        <h2 className="mt-1 text-xl font-semibold">Certificate</h2>

        <p className="mt-1 text-sm text-zinc-500">
          Select the code signing certificate.
        </p>
      </div>

      <button
        type="button"
        onClick={handleSelect}
        className="w-full rounded-xl border border-dashed border-zinc-700 bg-zinc-950 p-6 text-center transition hover:border-zinc-500 hover:bg-zinc-900"
      >
        {state.certificate ? (
          <>
            <p className="text-sm font-medium text-zinc-200">
              {certificateName}
            </p>

            <p className="mt-1 break-all text-xs text-zinc-500">
              {state.certificate}
            </p>

            <p className="mt-3 text-xs text-zinc-400">
              Click to change certificate
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium">Select PFX Certificate</p>

            <p className="mt-1 text-xs text-zinc-500">.pfx or .p12</p>
          </>
        )}
      </button>

      {state.certificate && (
        <div className="mt-5">
          <label className="text-xs text-zinc-400">Certificate Password</label>

          <input
            type="password"
            value={state.certificatePassword}
            onChange={(event) =>
              setState((current) => ({
                ...current,
                certificatePassword: event.target.value,
              }))
            }
            placeholder="Enter certificate password"
            className="mt-2 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
          />
        </div>
      )}
    </div>
  );
}
