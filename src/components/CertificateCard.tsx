interface CertificateCardProps {
  certificate: string | null;
  password: string;
  onSelect: () => void;
  onPasswordChange: (password: string) => void;
  onRemove: () => void;
}

export default function CertificateCard({
  certificate,
  password,
  onSelect,
  onPasswordChange,
  onRemove,
}: CertificateCardProps) {
  const certificateName = certificate ? certificate.split(/[\\/]/).pop() : null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <h2 className="text-sm font-medium">Certificate</h2>

      <div className="mt-4 flex gap-2">
        <div className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2">
          {certificate ? (
            <>
              <p className="truncate text-sm text-zinc-200">
                {certificateName}
              </p>

              <p className="mt-0.5 truncate text-xs text-zinc-500">
                {certificate}
              </p>
            </>
          ) : (
            <p className="text-sm text-zinc-500">No certificate selected</p>
          )}
        </div>

        <button
          type="button"
          onClick={onSelect}
          className="shrink-0 rounded-lg border border-zinc-700 px-3 py-2 text-sm hover:bg-zinc-800"
        >
          {certificate ? "Change" : "Select"}
        </button>

        {certificate && (
          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
          >
            Remove
          </button>
        )}
      </div>

      {certificate && (
        <div className="mt-4">
          <label className="text-xs text-zinc-400">Certificate Password</label>

          <input
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            placeholder="Enter password"
            className="mt-2 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
          />
        </div>
      )}
    </section>
  );
}
