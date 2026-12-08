import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { useWindowManager } from "../../window-manager"
import type { AppProps } from "../types"
import { Line, Seg, complete, run } from "./commands"
import { HOME_PATH, formatPath } from "./fs"

type Entry = { kind: "prompt"; cwd: string[]; input: string } | { kind: "output"; line: Line }

const TONE_CLASS: Record<NonNullable<Seg["tone"]>, string> = {
  dir: "text-[#1c4fd1] font-bold",
  error: "text-[#c4261d]",
  dim: "text-[#7a7a7a]",
  accent: "text-[#0f7b3a]",
}

const MAX_ENTRIES = 600

function Prompt({ cwd }: { cwd: string[] }) {
  return (
    <span className="whitespace-pre">
      <span className="text-[#0f7b3a] font-bold">sameer@portfolio</span> <span className="text-[#1c4fd1] font-bold">{formatPath(cwd)}</span> %{" "}
    </span>
  )
}

function OutputLine({ line }: { line: Line }) {
  return (
    <div className="whitespace-pre-wrap break-words min-h-[1.45em]">
      {line.map((seg, i) =>
        seg.href ? (
          <a key={i} href={seg.href} target="_blank" rel="noopener noreferrer" className="underline">
            {seg.text}
          </a>
        ) : (
          <span key={i} className={seg.tone ? TONE_CLASS[seg.tone] : undefined}>
            {seg.text}
          </span>
        )
      )}
    </div>
  )
}

const welcome = (): Entry[] => [
  {
    kind: "output",
    line: [{ text: `Last login: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} on ttys000`, tone: "dim" }],
  },
  { kind: "output", line: [{ text: "Type " }, { text: "help", tone: "accent" }, { text: " to see what you can do. Try " }, { text: "ls", tone: "accent" }, { text: " or " }, { text: "cat about.txt", tone: "accent" }, { text: "." }] },
]

export default function Terminal({ params, nonce, active }: AppProps) {
  const { open, close } = useWindowManager()
  const [entries, setEntries] = useState<Entry[]>(welcome)
  const [cwd, setCwd] = useState<string[]>(HOME_PATH)
  const [prevCwd, setPrevCwd] = useState<string[]>(HOME_PATH)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [input, setInput] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  // Latest state for execute(), which can be triggered from outside (menu "Help").
  const stateRef = useRef({ cwd, prevCwd, history })
  stateRef.current = { cwd, prevCwd, history }

  const execute = useCallback(
    (raw: string) => {
      const { cwd, prevCwd, history } = stateRef.current
      const nextHistory = raw.trim() ? [...history, raw] : history
      const result = run(raw, { cwd, prevCwd, history: nextHistory })

      if (raw.trim()) setHistory(nextHistory)
      setHistoryIndex(null)

      if (result.clear) {
        setEntries([])
        return
      }

      setEntries((prev) =>
        [
          ...prev,
          { kind: "prompt", cwd, input: raw } as Entry,
          ...result.lines.map((line) => ({ kind: "output", line }) as Entry),
        ].slice(-MAX_ENTRIES)
      )

      if (result.cwd) {
        setPrevCwd(cwd)
        setCwd(result.cwd)
      }
      if (result.open) {
        if ("url" in result.open) window.open(result.open.url, "_blank", "noopener,noreferrer")
        else open(result.open.app, result.open.params)
      }
      if (result.exit) close("terminal")
    },
    [open, close]
  )

  // Commands requested from elsewhere, e.g. Help → Terminal Commands.
  // Guarded by nonce so a request runs exactly once (StrictMode re-runs mount effects).
  const handledNonce = useRef(0)
  useEffect(() => {
    if (handledNonce.current === nonce) return
    handledNonce.current = nonce
    const cmd = params?.run
    if (typeof cmd === "string") execute(cmd)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce])

  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries])

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      execute(input)
      setInput("")
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (!history.length) return
      const i = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(i)
      setInput(history[i])
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (historyIndex === null) return
      const i = historyIndex + 1
      if (i >= history.length) {
        setHistoryIndex(null)
        setInput("")
      } else {
        setHistoryIndex(i)
        setInput(history[i])
      }
    } else if (e.key === "Tab") {
      e.preventDefault()
      const result = complete(input, cwd)
      if (result.options) {
        const optionsLine: Line = result.options.flatMap((o, i) => [
          { text: o, tone: o.endsWith("/") ? ("dir" as const) : undefined },
          ...(i < result.options!.length - 1 ? [{ text: "  " }] : []),
        ])
        setEntries((prev) => [...prev, { kind: "prompt", cwd, input }, { kind: "output", line: optionsLine }])
      }
      setInput(result.input)
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
    } else if (e.key === "c" && e.ctrlKey) {
      e.preventDefault()
      setEntries((prev) => [...prev, { kind: "prompt", cwd, input: `${input}^C` }])
      setInput("")
    }
  }

  return (
    <div
      ref={scrollRef}
      className="os-terminal os-scroll flex-1 min-h-0 px-2 py-1.5"
      onMouseUp={() => {
        // Focus the prompt on click, but don't steal a text selection.
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
      }}
    >
      {entries.map((entry, i) =>
        entry.kind === "prompt" ? (
          <div key={i} className="whitespace-pre-wrap break-words">
            <Prompt cwd={entry.cwd} />
            {entry.input}
          </div>
        ) : (
          <OutputLine key={i} line={entry.line} />
        )
      )}
      <div className="flex">
        <Prompt cwd={cwd} />
        <input
          ref={inputRef}
          className="os-terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal input"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </div>
    </div>
  )
}
