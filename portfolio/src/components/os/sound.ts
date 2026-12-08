/**
 * Interface sounds (Kenney "Interface Sounds", CC0; see public/os-sounds/NOTICE.md).
 *
 * Web Audio with pre-decoded buffers so a click sounds the instant it happens.
 * Files are fetched and decoded as soon as the desktop mounts (decoding needs no
 * gesture), so even the very first click is heard. The AudioContext itself is
 * only created on the first user gesture, since browsers block audio before that.
 */
import { useSyncExternalStore } from "react"

export type SoundName = "click" | "select" | "open" | "close" | "minimize" | "zoom"

const NAMES: SoundName[] = ["click", "select", "open", "close", "minimize", "zoom"]

// Kept quiet: these are feedback, not features.
const VOLUME: Record<SoundName, number> = {
  click: 0.32,
  select: 0.26,
  open: 0.28,
  close: 0.28,
  minimize: 0.26,
  zoom: 0.26,
}

const STORAGE_KEY = "os-sound"
const REPEAT_GUARD_MS = 40

let ctx: AudioContext | null = null
const buffers = new Map<SoundName, AudioBuffer>()
let preloading = false
const lastPlayed = new Map<SoundName, number>()
let enabled = readEnabled()
const listeners = new Set<() => void>()

function readEnabled() {
  try {
    return typeof window === "undefined" || localStorage.getItem(STORAGE_KEY) !== "off"
  } catch {
    return true
  }
}

/**
 * Fetch and decode every sound ahead of time. An OfflineAudioContext can decode
 * without a user gesture, and the resulting AudioBuffers play in any context.
 */
export function preloadSounds() {
  if (preloading || typeof window === "undefined" || typeof OfflineAudioContext === "undefined") return
  preloading = true
  const decoder = new OfflineAudioContext(1, 1, 44100)
  NAMES.forEach(async (name) => {
    try {
      const res = await fetch(`/os-sounds/${name}.wav`)
      buffers.set(name, await decoder.decodeAudioData(await res.arrayBuffer()))
    } catch {
      // A missing sound just stays silent.
    }
  })
}

/** Call from a user gesture: creates the AudioContext that plays the sounds. */
export function unlockSound() {
  if (ctx || typeof window === "undefined") return
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return
  ctx = new Ctor()
  preloadSounds()
}

export function playSound(name: SoundName) {
  if (!enabled || !ctx) return
  const buffer = buffers.get(name)
  if (!buffer) return
  const now = performance.now()
  if (now - (lastPlayed.get(name) ?? 0) < REPEAT_GUARD_MS) return
  lastPlayed.set(name, now)
  if (ctx.state === "suspended") void ctx.resume()
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  gain.gain.value = VOLUME[name]
  source.buffer = buffer
  source.connect(gain).connect(ctx.destination)
  source.start()
}

export function setSoundEnabled(next: boolean) {
  enabled = next
  try {
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off")
  } catch {
    // ignore
  }
  listeners.forEach((l) => l())
}

export function useSoundEnabled() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => enabled,
    () => true
  )
}

/**
 * Pick the sound for a pointer press anywhere on the desktop. Sound is kept for
 * meaningful presses: buttons, tabs, the dock and icons. Menus and list rows
 * stay quiet (they're browsed, not committed to), and window buttons are
 * skipped because their actions play their own sounds.
 */
export function soundForTarget(target: HTMLElement): SoundName | null {
  if (target.closest(".os-traffic, .os-terminal, .os-menubar, input, textarea, .os-table, .os-tree")) return null
  const el = target.closest<HTMLElement>(".os-desk-icon, button, a, [role='tab'], summary")
  if (!el || (el as HTMLButtonElement).disabled) return null
  if (el.matches(".os-desk-icon")) return "select"
  return "click"
}
