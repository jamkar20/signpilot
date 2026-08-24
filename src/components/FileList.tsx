interface FileListProps {
  files: string[];
  onRemove: (file: string) => void;
}

export default function FileList({ files, onRemove }: FileListProps) {
  if (files.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-700 p-8 text-center">
        <p className="text-sm text-zinc-400">No files selected</p>

        <p className="mt-1 text-xs text-zinc-600">
          Select one or more files to sign
        </p>
      </div>
    );
  }

  return (
    <div className="max-h-64 overflow-y-auto rounded-lg border border-zinc-800">
      {files.map((file) => (
        <div
          key={file}
          className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3 last:border-b-0"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-zinc-200">
              {file.split(/[\\/]/).pop()}
            </p>

            <p className="truncate text-xs text-zinc-500">{file}</p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(file)}
            className="shrink-0 rounded-md px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}
