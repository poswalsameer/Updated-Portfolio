"use client"

import { memo, useCallback, useRef, useState } from "react"
import { Transition, motion, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"
import { APPS } from "./app-meta"
import { Rect, WindowState, clampRect, useWindowManager, workArea } from "./window-manager"

type Props = {
  win: WindowState
  active: boolean
  zIndex: number
  children: React.ReactNode
}

type Gesture = { kind: "move" | "resize"; startX: number; startY: number; origin: Rect }

// Zoom, restore and open use a critically damped spring (no overshoot): it
// retargets from the current position and velocity, so reversing mid-flight
// stays continuous. Minimise accelerates into the Window menu, where it's restored from.
const SPRING = { type: "spring", bounce: 0, duration: 0.35 } as const
const EASE_SUCK = [0.77, 0, 0.175, 1] as const
const GEOMETRY = ["left", "top", "width", "height"] as const

/** Centre of the menu bar's Window menu, the place minimised windows go to and return from. */
function minimizeTarget() {
  const el = document.querySelector('[data-menu-id="window"]')
  const r = el?.getBoundingClientRect()
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 240, y: 11 }
}

function OsWindow({ win, active, zIndex, children }: Props) {
  const { close, minimize, toggleZoom, focus, setRect, viewport } = useWindowManager()
  const reduceMotion = useReducedMotion()
  const meta = APPS[win.id]
  const gesture = useRef<Gesture | null>(null)
  const elRef = useRef<HTMLDivElement>(null)
  // While dragging/resizing, the rect lives here and is committed on release,
  // so the rest of the desktop doesn't re-render on every pointer move.
  const [live, setLiveState] = useState<Rect | null>(null)
  const liveRef = useRef<Rect | null>(null)
  const setLive = (next: Rect | null) => {
    liveRef.current = next
    setLiveState(next)
  }
  const rect = live ?? win.rect

  const begin = useCallback(
    (kind: Gesture["kind"]) => (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return
      if (kind === "move" && (e.target as HTMLElement).closest("button")) return
      e.preventDefault()
      focus(win.id)
      e.currentTarget.setPointerCapture(e.pointerId)
      // Start from where the window is on screen right now, not where an
      // in-flight zoom is heading, so grabbing it mid-animation never jumps.
      const el = elRef.current
      const origin = el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : win.rect
      gesture.current = { kind, startX: e.clientX, startY: e.clientY, origin }
      document.body.classList.add("os-dragging", kind === "move" ? "os-moving" : "os-resizing")
    },
    [focus, win.id, win.rect]
  )

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const g = gesture.current
      if (!g) return
      const dx = e.clientX - g.startX
      const dy = e.clientY - g.startY
      if (g.kind === "move") {
        // Same bounds as on release: the window stops at the menu bar and the dock.
        setLive(clampRect({ ...g.origin, x: g.origin.x + dx, y: g.origin.y + dy }, viewport))
      } else {
        const area = workArea(viewport)
        const maxH = area.top + area.height - g.origin.y
        setLive({
          ...g.origin,
          w: Math.max(meta.minWidth, g.origin.w + dx),
          h: Math.min(maxH, Math.max(meta.minHeight, g.origin.h + dy)),
        })
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [meta.minHeight, meta.minWidth, viewport]
  )

  const end = useCallback(() => {
    if (!gesture.current) return
    gesture.current = null
    document.body.classList.remove("os-dragging", "os-moving", "os-resizing")
    if (liveRef.current) setRect(win.id, liveRef.current)
    setLive(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setRect, win.id])

  const centre = { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 }

  // Minimise: shrink into the Window menu. Restoring reverses the same path.
  let hidden = { opacity: 0, x: 0, y: 0, scale: 1 }
  if (win.minimized && !reduceMotion) {
    const target = minimizeTarget()
    hidden = { opacity: 0, x: target.x - centre.x, y: target.y - centre.y, scale: 0.04 }
  }

  // Open: grow out of the icon that was clicked (transform only, so the content
  // isn't re-laid-out every frame). Without an icon, a gentle centred fade.
  const origin = win.origin
  const initialTransform =
    origin && !reduceMotion
      ? {
          x: origin.x + origin.w / 2 - centre.x,
          y: origin.y + origin.h / 2 - centre.y,
          scale: Math.max(0.04, origin.w / rect.w),
        }
      : { x: 0, y: 0, scale: reduceMotion ? 1 : 0.96 }

  const geometryInstant = Object.fromEntries(GEOMETRY.map((k) => [k, { duration: 0 }]))
  const transition: Transition = win.minimized
    ? { duration: reduceMotion ? 0.15 : 0.42, ease: EASE_SUCK, opacity: { duration: 0.42, ease: [0.6, 0, 1, 1] } }
    : {
        ...(reduceMotion ? { duration: 0 } : SPRING),
        opacity: { duration: 0.18, ease: "easeOut" },
        // While dragging/resizing, geometry tracks the pointer 1:1.
        ...(live || reduceMotion ? geometryInstant : {}),
      }

  return (
    <motion.div
      ref={elRef}
      role="dialog"
      aria-label={meta.title}
      className={cn("os-window", meta.metal && "is-metal", !active && "is-inactive")}
      style={{
        zIndex,
        pointerEvents: win.minimized ? "none" : undefined,
        transformOrigin: "50% 50%",
      }}
      initial={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, opacity: 0, ...initialTransform }}
      animate={{
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        ...(win.minimized ? hidden : { opacity: 1, x: 0, y: 0, scale: 1 }),
      }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15, ease: "easeOut" } }}
      transition={transition}
      aria-hidden={win.minimized || undefined}
      onPointerDownCapture={() => {
        if (!active) focus(win.id)
      }}
    >
      <div
        className="os-titlebar"
        onPointerDown={begin("move")}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button")) minimize(win.id)
        }}
      >
        <div className="os-traffic">
          <button className="is-close" aria-label={`Close ${meta.title}`} onClick={() => close(win.id)}>
            <span aria-hidden="true">×</span>
          </button>
          <button className="is-min" aria-label={`Minimize ${meta.title}`} onClick={() => minimize(win.id)}>
            <span aria-hidden="true">−</span>
          </button>
          <button className="is-zoom" aria-label={`Zoom ${meta.title}`} onClick={() => toggleZoom(win.id)}>
            <span aria-hidden="true">+</span>
          </button>
        </div>
        <div className="os-titlebar-title">{meta.title}</div>
      </div>

      <div className="os-window-body">
        {children}
        {!active && meta.embedsFrame && <div className="os-window-shield" onPointerDown={() => focus(win.id)} />}
      </div>

      <div
        className="os-resize"
        aria-hidden="true"
        onPointerDown={begin("resize")}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
      />
    </motion.div>
  )
}

export default memo(OsWindow)
