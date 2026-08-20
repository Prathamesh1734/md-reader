interface EmptyStateProps {
  onOpen: () => void
  isDragging: boolean
}

export function EmptyState({ onOpen, isDragging }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-1 items-center justify-center p-8">
      <div
        className={`flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-8 py-14 text-center transition-colors ${
          isDragging
            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
            : 'border-[var(--border)]'
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 2h9l5 5v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-[var(--text-heading)]">
          {isDragging ? 'Drop your files here' : 'No file open'}
        </h2>
        <p className="text-sm text-[var(--text-muted)]">
          Drag &amp; drop one or more .md files anywhere on this window, or
          browse from your computer.
        </p>
        <button
          onClick={onOpen}
          className="mt-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          Browse files
        </button>
      </div>
    </div>
  )
}
