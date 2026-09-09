import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from 'react'
import { Sidebar } from './components/Sidebar'
import { MarkdownViewer } from './components/MarkdownViewer'
import { ThemeToggle } from './components/ThemeToggle'
import { EmptyState } from './components/EmptyState'
import type { MdFile } from './lib/types'

const MD_EXTENSIONS = ['.md', '.markdown']

function isMarkdownFile(name: string) {
  return MD_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext))
}

let idCounter = 0
function nextId() {
  idCounter += 1
  return `${Date.now()}-${idCounter}`
}

function App() {
  const [files, setFiles] = useState<MdFile[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  // Ids whose MarkdownViewer has been mounted at least once. Parsing a large
  // markdown file through the react-markdown pipeline is a ~hundreds-of-ms
  // synchronous cost, so once a file is rendered we keep it mounted (just
  // hidden) and switching back to it is a cheap CSS toggle.
  const [mountedIds, setMountedIds] = useState<Set<string>>(new Set())
  const rafRef = useRef<number | undefined>(undefined)

  const addFiles = useCallback(async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((f) => isMarkdownFile(f.name))
    if (incoming.length === 0) return

    const loaded: MdFile[] = await Promise.all(
      incoming.map(async (file) => ({
        id: nextId(),
        name: file.name,
        content: await file.text(),
      })),
    )

    setFiles((prev) => [...prev, ...loaded])
    setActiveId(loaded[0].id)
  }, [])

  const handleRemove = useCallback(
    (id: string) => {
      setFiles((prev) => prev.filter((f) => f.id !== id))
      setMountedIds((prev) => {
        if (!prev.has(id)) return prev
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      setActiveId((current) => {
        if (current !== id) return current
        const remaining = files.filter((f) => f.id !== id)
        return remaining[0]?.id ?? null
      })
    },
    [files],
  )

  // Defer mounting a not-yet-rendered viewer until after the browser has
  // painted the click feedback (active row, header, spinner). Without this the
  // long synchronous render can swallow the paint and the click looks dead.
  useEffect(() => {
    if (!activeId || mountedIds.has(activeId)) return
    const id = activeId
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setMountedIds((prev) => {
          if (prev.has(id)) return prev
          const next = new Set(prev)
          next.add(id)
          return next
        })
      })
    })
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current)
    }
  }, [activeId, mountedIds])

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.dataTransfer.types.includes('Files')) setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files)
  }

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeId) ?? null,
    [files, activeId],
  )

  const activeReady = activeId !== null && mountedIds.has(activeId)

  return (
    <div
      className="flex h-screen w-screen overflow-hidden bg-[var(--bg)]"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Sidebar
        files={files}
        activeId={activeId}
        onSelect={setActiveId}
        onRemove={handleRemove}
        onAddFiles={addFiles}
      />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] px-6">
          <span className="truncate text-sm font-medium text-[var(--text-heading)]">
            {activeFile ? activeFile.name : 'Markdown Reader'}
          </span>
          <ThemeToggle />
        </header>

        <main className="relative min-h-0 flex-1">
          {files.length === 0 ? (
            <EmptyState
              isDragging={isDragging}
              onOpen={() => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = '.md,.markdown,text/markdown'
                input.multiple = true
                input.onchange = () => {
                  if (input.files?.length) addFiles(input.files)
                }
                input.click()
              }}
            />
          ) : (
            <>
              {files
                .filter((f) => f.id === activeId || mountedIds.has(f.id))
                .map((f) => (
                  <div
                    key={f.id}
                    hidden={f.id !== activeId}
                    className="absolute inset-0 overflow-y-auto"
                  >
                    {mountedIds.has(f.id) && (
                      <div className="mx-auto max-w-3xl px-8 py-10">
                        <MarkdownViewer content={f.content} />
                      </div>
                    )}
                  </div>
                ))}

              {!activeReady && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex items-center gap-3 text-sm text-[var(--text-muted)]">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--accent)]" />
                    Rendering…
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {isDragging && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--accent-soft)]/70">
            <div className="rounded-2xl border-2 border-dashed border-[var(--accent)] bg-[var(--bg-elevated)] px-10 py-8 text-center shadow-lg">
              <p className="text-base font-semibold text-[var(--text-heading)]">
                Drop to open
              </p>
              <p className="text-sm text-[var(--text-muted)]">
                Markdown files (.md, .markdown)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
