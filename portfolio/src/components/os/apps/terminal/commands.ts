import { socials } from "@/constants"
import { APPS, findApp } from "../../app-meta"
import { FsNode, HOME_PATH, OpenTarget, absolutePath, getNode, resolvePath } from "./fs"

export type Tone = "dir" | "error" | "dim" | "accent"
export type Seg = { text: string; tone?: Tone; href?: string }
export type Line = Seg[]

export type Context = { cwd: string[]; prevCwd: string[]; history: string[] }

export type Result = {
  lines: Line[]
  cwd?: string[]
  clear?: boolean
  open?: OpenTarget
  exit?: boolean
}

const text = (t: string, tone?: Tone): Line => [{ text: t, tone }]
const error = (t: string): Result => ({ lines: [text(t, "error")] })

const WRITE_COMMANDS = new Set([
  "mkdir", "touch", "rm", "rmdir", "mv", "cp", "ln", "chmod", "chown", "chgrp", "tee", "truncate",
  "dd", "install", "unlink", "shred", "tar", "zip", "unzip", "gzip", "gunzip", "mkfile", "rsync",
])
const EDITORS = new Set(["nano", "vim", "vi", "nvim", "emacs", "pico", "ed", "code"])
const UNAVAILABLE = new Set([
  "npm", "npx", "pnpm", "yarn", "bun", "node", "python", "python3", "pip", "brew", "apt", "apt-get",
  "git", "curl", "wget", "ssh", "scp", "kill", "killall", "reboot", "shutdown", "bash", "zsh", "sh",
])

const LINKS: Record<string, string> = {
  github: socials.github,
  twitter: socials.twitter,
  x: socials.twitter,
  linkedin: socials.linkedin,
  email: `mailto:${socials.email}`,
  mail: `mailto:${socials.email}`,
}

const HELP: [string, string][] = [
  ["help", "show this list"],
  ["ls [-l] [-a] [path]", "list a folder"],
  ["cd [path]", "change folder (~, .., -, /)"],
  ["pwd", "print the current folder"],
  ["cat <file>", "print a file"],
  ["tree [path]", "show a folder as a tree"],
  ["open <file|app|link>", "open in a window, e.g. open projects, open github"],
  ["whoami", "who's here"],
  ["date", "current date and time"],
  ["echo <text>", "print text"],
  ["history", "previous commands"],
  ["clear", "clear the screen (or Ctrl+L)"],
  ["exit", "close the terminal"],
]

export const COMMANDS = ["help", "ls", "cd", "pwd", "cat", "tree", "open", "whoami", "date", "echo", "history", "clear", "exit"]

/** Split on whitespace, honouring single and double quotes. */
export function tokenize(input: string): string[] {
  const tokens: string[] = []
  let current = ""
  let quote: string | null = null
  let has = false
  for (const ch of input) {
    if (quote) {
      if (ch === quote) quote = null
      else current += ch
    } else if (ch === '"' || ch === "'") {
      quote = ch
      has = true
    } else if (/\s/.test(ch)) {
      if (has || current) tokens.push(current)
      current = ""
      has = false
    } else {
      current += ch
      has = true
    }
  }
  if (has || current) tokens.push(current)
  return tokens
}

const nameOf = (node: FsNode) => (node.kind === "dir" ? `${node.name}/` : node.name)
const sizeOf = (node: FsNode) => {
  if (node.kind === "dir") return "-"
  const bytes = node.binary ? 180_000 + node.content.length * 1000 : node.content.length
  return bytes > 1024 ? `${(bytes / 1024).toFixed(1)}K` : `${bytes}B`
}

function listEntries(node: FsNode, long: boolean, all: boolean): Line[] {
  if (node.kind === "file") return [[{ text: node.name }]]
  const entries: { name: string; dir: boolean; node?: FsNode }[] = [
    ...(all ? [{ name: "./", dir: true }, { name: "../", dir: true }] : []),
    ...node.children.map((c) => ({ name: nameOf(c), dir: c.kind === "dir", node: c })),
  ]
  if (!entries.length) return []
  if (!long) {
    const line: Line = []
    entries.forEach((e, i) => {
      line.push({ text: e.name, tone: e.dir ? "dir" : undefined })
      if (i < entries.length - 1) line.push({ text: "  " })
    })
    return [line]
  }
  return entries.map((e) => [
    { text: `${e.dir ? "dr-xr-xr-x" : "-r--r--r--"}  sameer  staff  ${(e.node ? sizeOf(e.node) : "-").padStart(7)}  `, tone: "dim" },
    { text: e.name, tone: e.dir ? "dir" : undefined },
  ])
}

function treeLines(node: FsNode, prefix = ""): Line[] {
  if (node.kind !== "dir") return []
  const lines: Line[] = []
  node.children.forEach((child, i) => {
    const last = i === node.children.length - 1
    lines.push([
      { text: `${prefix}${last ? "└── " : "├── "}`, tone: "dim" },
      { text: nameOf(child), tone: child.kind === "dir" ? "dir" : undefined },
    ])
    lines.push(...treeLines(child, prefix + (last ? "    " : "│   ")))
  })
  return lines
}

function linkify(content: string): Line[] {
  return content.split("\n").map((row) => {
    const segs: Line = []
    let last = 0
    for (const m of Array.from(row.matchAll(/https?:\/\/\S+/g))) {
      if (m.index! > last) segs.push({ text: row.slice(last, m.index) })
      segs.push({ text: m[0], href: m[0] })
      last = m.index! + m[0].length
    }
    if (last < row.length || !segs.length) segs.push({ text: row.slice(last) })
    return segs
  })
}

export function run(input: string, ctx: Context): Result {
  const trimmed = input.trim()
  if (!trimmed) return { lines: [] }

  if (/(^|[^\\])>/.test(trimmed)) return error("zsh: read-only file system")
  if (/\|/.test(trimmed)) return error("zsh: pipes aren't supported here")

  const [cmd, ...args] = tokenize(trimmed)
  const flags = args.filter((a) => a.startsWith("-") && a !== "-")
  const operands = args.filter((a) => !a.startsWith("-") || a === "-")

  if (WRITE_COMMANDS.has(cmd)) return error(`${cmd}: read-only file system`)
  if (EDITORS.has(cmd)) return error(`${cmd}: read-only file system, files can't be edited here`)
  if (cmd === "sudo" || cmd === "su") return error("sameer is not in the sudoers file. This incident will be reported.")
  if (UNAVAILABLE.has(cmd)) return error(`${cmd}: not available in this terminal. Try \`help\`.`)

  switch (cmd) {
    case "help":
      return {
        lines: [
          text("Available commands:"),
          ...HELP.map(([c, d]) => [{ text: `  ${c.padEnd(22)}`, tone: "accent" as Tone }, { text: d }]),
          text(""),
          text("This is a read-only file system: nothing can be created, changed or deleted.", "dim"),
        ],
      }

    case "pwd":
      return { lines: [text(absolutePath(ctx.cwd))] }

    case "whoami":
      return { lines: [text("sameer")] }

    case "date":
      return {
        lines: [
          text(
            new Date().toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              dateStyle: "full",
              timeStyle: "long",
            })
          ),
        ],
      }

    case "echo":
      return { lines: [text(args.join(" "))] }

    case "history":
      return { lines: ctx.history.map((h, i) => text(`${String(i + 1).padStart(4)}  ${h}`)) }

    case "clear":
      return { lines: [], clear: true }

    case "exit":
      return { lines: [], exit: true }

    case "cd": {
      const target = operands[0]
      if (!target || target === "~") return { lines: [], cwd: [...HOME_PATH] }
      if (target === "-") return { lines: [text(absolutePath(ctx.prevCwd))], cwd: ctx.prevCwd }
      const segs = resolvePath(ctx.cwd, target)
      if (!segs) return error(`cd: no such file or directory: ${target}`)
      if (getNode(segs)!.kind !== "dir") return error(`cd: not a directory: ${target}`)
      return { lines: [], cwd: segs }
    }

    case "ls": {
      const bad = flags.find((f) => !/^-[la]+$/.test(f))
      if (bad) return error(`ls: invalid option -- '${bad.replace(/^-+/, "")}'. Supported: -l, -a`)
      const long = flags.some((f) => f.includes("l"))
      const all = flags.some((f) => f.includes("a"))
      const targets = operands.length ? operands : ["."]
      const lines: Line[] = []
      targets.forEach((t, i) => {
        const segs = resolvePath(ctx.cwd, t)
        if (!segs) {
          lines.push(text(`ls: ${t}: No such file or directory`, "error"))
          return
        }
        if (targets.length > 1) lines.push(text(`${t}:`))
        lines.push(...listEntries(getNode(segs)!, long, all))
        if (targets.length > 1 && i < targets.length - 1) lines.push(text(""))
      })
      return { lines }
    }

    case "cat": {
      if (!operands.length) return error("cat: missing file operand")
      const lines: Line[] = []
      for (const t of operands) {
        const segs = resolvePath(ctx.cwd, t)
        const node = segs && getNode(segs)
        if (!node) lines.push(text(`cat: ${t}: No such file or directory`, "error"))
        else if (node.kind === "dir") lines.push(text(`cat: ${t}: Is a directory`, "error"))
        else if (node.binary) lines.push(text(`cat: ${t}: binary file, try \`open ${t}\``, "error"))
        else lines.push(...linkify(node.content))
      }
      return { lines }
    }

    case "tree": {
      const t = operands[0] ?? "."
      const segs = resolvePath(ctx.cwd, t)
      if (!segs) return error(`tree: ${t}: No such file or directory`)
      const node = getNode(segs)!
      return { lines: [text(t, "dir"), ...treeLines(node)] }
    }

    case "open": {
      const t = operands[0]
      if (!t) return error("usage: open <file|app|link>")
      if (/^https?:\/\//.test(t)) return { lines: [], open: { url: t } }
      const segs = resolvePath(ctx.cwd, t)
      const node = segs && getNode(segs)
      if (node?.open) return { lines: [], open: node.open }
      if (node) return error(`open: ${t}: no application can open this, try \`cat ${t}\``)
      const app = findApp(t)
      if (app) return { lines: [], open: { app } }
      const link = LINKS[t.toLowerCase()]
      if (link) return { lines: [], open: { url: link } }
      return error(`open: ${t}: not found. Apps: ${Object.values(APPS).map((a) => a.title.toLowerCase().replace(" ", "-")).join(", ")}`)
    }

    default:
      return error(`zsh: command not found: ${cmd}`)
  }
}

/** Tab completion for the last word. Returns the new input and, for multiple matches, the options. */
export function complete(input: string, cwd: string[]): { input: string; options?: string[] } {
  const endsWithSpace = /\s$/.test(input)
  const tokens = tokenize(input)
  if (!endsWithSpace && tokens.length <= 1) {
    const word = tokens[0] ?? ""
    const matches = COMMANDS.filter((c) => c.startsWith(word))
    if (matches.length === 1) return { input: `${matches[0]} ` }
    return { input, options: matches.length > 1 ? matches : undefined }
  }

  const word = endsWithSpace ? "" : tokens[tokens.length - 1]
  const slash = word.lastIndexOf("/")
  const dirPart = slash >= 0 ? word.slice(0, slash + 1) : ""
  const prefix = slash >= 0 ? word.slice(slash + 1) : word
  const segs = resolvePath(cwd, dirPart || ".")
  const node = segs && getNode(segs)
  if (!node || node.kind !== "dir") return { input }

  const matches = node.children.filter((c) => c.name.startsWith(prefix))
  if (!matches.length) return { input }
  const base = input.slice(0, input.length - word.length)
  if (matches.length === 1) {
    const m = matches[0]
    return { input: `${base}${dirPart}${m.name}${m.kind === "dir" ? "/" : " "}` }
  }
  const names = matches.map((m) => m.name)
  let common = names[0]
  for (const n of names) while (!n.startsWith(common)) common = common.slice(0, -1)
  return { input: `${base}${dirPart}${common}`, options: matches.map(nameOf) }
}
