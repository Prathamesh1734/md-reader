import { useRef, type ChangeEvent } from "react";
import type { MdFile } from "../lib/types";

interface SidebarProps {
  files: MdFile[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onAddFiles: (fileList: FileList) => void;
}

function FileIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      className="shrink-0"
    >
      <path
        d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M14 2v6h6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path
        d="M18 6 6 18M6 6l12 12"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar({
  files,
  activeId,
  onSelect,
  onRemove,
  onAddFiles,
}: SidebarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) onAddFiles(e.target.files);
    e.target.value = "";
  };

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-sidebar)]">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent)] text-sm font-semibold text-white">
          M
        </div>
        <span className="text-sm font-semibold text-[var(--text-heading)]">
          MD Reader
        </span>
      </div>

      <div className="px-3">
        <button
          onClick={() => inputRef.current?.click()}
          className="w-full cursor-pointer rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          + Open .md files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".md,.markdown,text/markdown"
          multiple
          className="hidden"
          onChange={handleChange}
        />
      </div>

      <div className="mt-4 flex-1 overflow-y-auto px-2 pb-4">
        {files.length === 0 ? (
          <p className="px-2 py-2 text-xs leading-relaxed text-[var(--text-muted)]">
            No files yet. Open one, or drag &amp; drop .md files anywhere on
            this window.
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {files.map((f) => (
              <li key={f.id}>
                <button
                  onClick={() => onSelect(f.id)}
                  className={`group flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors cursor-pointer ${
                    f.id === activeId
                      ? "bg-[var(--bg-active)] text-[var(--text-heading)]"
                      : "text-[var(--text)] hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  <FileIcon />
                  <span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(f.id);
                    }}
                    className="shrink-0 rounded p-0.5 text-[var(--text-muted)] opacity-0 hover:bg-[var(--border)] group-hover:opacity-100"
                  >
                    <CloseIcon />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
