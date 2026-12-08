"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react"
import { APPS, AppId, DOCK_HEIGHT, MENUBAR_HEIGHT, WALLPAPERS, WallpaperId } from "./app-meta"
import { playSound } from "./sound"

export type Rect = { x: number; y: number; w: number; h: number }
export type AppParams = Record<string, unknown>

export type WindowState = {
  id: AppId
  rect: Rect
  /** Rect to go back to when un-zooming; set only while zoomed. */
  restore?: Rect
  minimized: boolean
  params?: AppParams
  /** Bumped on every open() so apps can react to repeated requests (e.g. "run help"). */
  nonce: number
  /** Screen rect of the icon this window was opened from; it grows out of it. */
  origin?: Rect
}

type Viewport = { w: number; h: number }

type State = {
  windows: Partial<Record<AppId, WindowState>>
  /** Stacking order, last = front. */
  order: AppId[]
  cascade: number
  viewport: Viewport
}

type Action =
  | { type: "open"; id: AppId; params?: AppParams; origin?: Rect }
  | { type: "close"; id: AppId }
  | { type: "focus"; id: AppId }
  | { type: "minimize"; id: AppId }
  | { type: "toggleZoom"; id: AppId }
  | { type: "setRect"; id: AppId; rect: Rect }
  | { type: "minimizeAll" }
  | { type: "showAll" }
  | { type: "cascadeAll" }
  | { type: "viewport"; viewport: Viewport }

const MIN_VISIBLE = 80

/** The usable desktop: below the menu bar, above the dock, full width. */
export function workArea(vp: Viewport) {
  const top = MENUBAR_HEIGHT
  return { top, left: 0, width: vp.w, height: Math.max(200, vp.h - top - DOCK_HEIGHT) }
}

/**
 * Keep a window inside the work area vertically (never under the menu bar or
 * the dock), and at least partly on screen horizontally.
 */
export function clampRect(rect: Rect, vp: Viewport): Rect {
  const area = workArea(vp)
  const w = Math.min(rect.w, area.width)
  const h = Math.min(rect.h, area.height)
  const x = Math.min(Math.max(rect.x, MIN_VISIBLE - w), vp.w - MIN_VISIBLE)
  const y = Math.min(Math.max(rect.y, area.top), area.top + area.height - h)
  return { x, y, w, h }
}

function defaultRect(id: AppId, cascade: number, vp: Viewport, centered: boolean): Rect {
  const meta = APPS[id]
  const area = workArea(vp)
  const w = Math.min(meta.width, area.width - 24)
  const h = Math.min(meta.height, area.height - 24)
  if (centered) {
    return { x: Math.round((vp.w - w) / 2), y: area.top + Math.max(12, Math.round((area.height - h) / 2)), w, h }
  }
  const offset = cascade * 26
  const x = Math.round((vp.w - w) / 2) - 140 + offset
  const y = area.top + 30 + offset
  return clampRect({ x, y: Math.min(y, area.top + area.height - h), w, h }, vp)
}

function toFront(order: AppId[], id: AppId) {
  return [...order.filter((o) => o !== id), id]
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "open": {
      const existing = state.windows[action.id]
      if (existing) {
        return {
          ...state,
          windows: {
            ...state.windows,
            [action.id]: {
              ...existing,
              minimized: false,
              params: action.params,
              nonce: existing.nonce + 1,
            },
          },
          order: toFront(state.order, action.id),
        }
      }
      const centered = state.order.length === 0
      const win: WindowState = {
        id: action.id,
        rect: defaultRect(action.id, state.cascade, state.viewport, centered),
        minimized: false,
        params: action.params,
        nonce: 1,
        origin: action.origin,
      }
      return {
        ...state,
        windows: { ...state.windows, [action.id]: win },
        order: toFront(state.order, action.id),
        cascade: centered ? state.cascade : (state.cascade + 1) % 7,
      }
    }
    case "close": {
      const windows = { ...state.windows }
      delete windows[action.id]
      const order = state.order.filter((o) => o !== action.id)
      return { ...state, windows, order, cascade: order.length === 0 ? 0 : state.cascade }
    }
    case "focus": {
      const win = state.windows[action.id]
      if (!win || state.order[state.order.length - 1] === action.id) return state
      return { ...state, order: toFront(state.order, action.id) }
    }
    case "minimize": {
      const win = state.windows[action.id]
      if (!win) return state
      return { ...state, windows: { ...state.windows, [action.id]: { ...win, minimized: true } } }
    }
    case "toggleZoom": {
      const win = state.windows[action.id]
      if (!win) return state
      const meta = APPS[action.id]
      if (win.restore) {
        return {
          ...state,
          windows: { ...state.windows, [action.id]: { ...win, rect: win.restore, restore: undefined } },
          order: toFront(state.order, action.id),
        }
      }
      const area = workArea(state.viewport)
      // Fill the work area edge to edge: menu bar to dock, side to side.
      const zoomed = {
        x: area.left,
        y: area.top,
        w: Math.max(meta.minWidth, area.width),
        h: Math.max(meta.minHeight, area.height),
      }
      return {
        ...state,
        windows: { ...state.windows, [action.id]: { ...win, restore: win.rect, rect: zoomed } },
        order: toFront(state.order, action.id),
      }
    }
    case "setRect": {
      const win = state.windows[action.id]
      if (!win) return state
      return {
        ...state,
        windows: {
          ...state.windows,
          [action.id]: { ...win, rect: clampRect(action.rect, state.viewport), restore: undefined },
        },
      }
    }
    case "minimizeAll": {
      const windows = { ...state.windows }
      for (const id of state.order) windows[id] = { ...windows[id]!, minimized: true }
      return { ...state, windows }
    }
    case "showAll": {
      const windows = { ...state.windows }
      for (const id of state.order) windows[id] = { ...windows[id]!, minimized: false }
      return { ...state, windows }
    }
    case "cascadeAll": {
      const windows = { ...state.windows }
      const area = workArea(state.viewport)
      state.order.forEach((id, i) => {
        const win = windows[id]!
        const meta = APPS[id]
        const w = Math.min(meta.width, area.width - 24)
        const h = Math.min(meta.height, area.height - 24 - i * 28)
        const rect = clampRect({ x: 24 + i * 28, y: area.top + 12 + i * 28, w, h: Math.max(meta.minHeight, h) }, state.viewport)
        windows[id] = { ...win, rect, restore: undefined, minimized: false }
      })
      return { ...state, windows, cascade: state.order.length % 7 }
    }
    case "viewport": {
      const windows = { ...state.windows }
      for (const id of state.order) {
        const win = windows[id]!
        windows[id] = { ...win, rect: clampRect(win.rect, action.viewport) }
      }
      return { ...state, windows, viewport: action.viewport }
    }
  }
}

type WindowManager = {
  windows: Partial<Record<AppId, WindowState>>
  order: AppId[]
  activeId: AppId | null
  viewport: Viewport
  /** `origin`: the screen rect of the icon that was clicked, so the window grows out of it. */
  open: (id: AppId, params?: AppParams, origin?: Rect) => void
  close: (id: AppId) => void
  focus: (id: AppId) => void
  minimize: (id: AppId) => void
  toggleZoom: (id: AppId) => void
  setRect: (id: AppId, rect: Rect) => void
  minimizeAll: () => void
  showAll: () => void
  cascadeAll: () => void
  wallpaper: WallpaperId
  setWallpaper: (id: WallpaperId) => void
}

const WindowManagerContext = createContext<WindowManager | null>(null)

const WALLPAPER_KEY = "os-wallpaper"

export function WindowManagerProvider({ children, viewport }: { children: React.ReactNode; viewport: Viewport }) {
  const [state, dispatch] = useReducer(reducer, { windows: {}, order: [], cascade: 0, viewport })
  // Latest state for the sound decisions below, without rebuilding the actions.
  const stateRef = useRef(state)
  stateRef.current = state
  const [wallpaper, setWallpaperState] = useState<WallpaperId>("aqua")

  useEffect(() => {
    dispatch({ type: "viewport", viewport })
  }, [viewport])

  useEffect(() => {
    try {
      const stored = localStorage.getItem(WALLPAPER_KEY) as WallpaperId | null
      if (stored && WALLPAPERS.some((w) => w.id === stored)) setWallpaperState(stored)
    } catch {
      // storage unavailable (private mode etc.): keep the default
    }
  }, [])

  const setWallpaper = useCallback((id: WallpaperId) => {
    setWallpaperState(id)
    try {
      localStorage.setItem(WALLPAPER_KEY, id)
    } catch {
      // ignore
    }
  }, [])

  const actions = useMemo(
    () => ({
      // Window actions play their own sounds, so every route (buttons, menus,
      // dock, terminal) sounds the same. Re-focusing a visible window is silent.
      open: (id: AppId, params?: AppParams, origin?: Rect) => {
        const win = stateRef.current.windows[id]
        if (!win || win.minimized) playSound("open")
        dispatch({ type: "open", id, params, origin })
      },
      close: (id: AppId) => {
        playSound("close")
        dispatch({ type: "close", id })
      },
      focus: (id: AppId) => dispatch({ type: "focus", id }),
      minimize: (id: AppId) => {
        playSound("minimize")
        dispatch({ type: "minimize", id })
      },
      toggleZoom: (id: AppId) => {
        playSound("zoom")
        dispatch({ type: "toggleZoom", id })
      },
      setRect: (id: AppId, rect: Rect) => dispatch({ type: "setRect", id, rect }),
      minimizeAll: () => {
        const { order, windows } = stateRef.current
        if (order.some((id) => !windows[id]?.minimized)) playSound("minimize")
        dispatch({ type: "minimizeAll" })
      },
      showAll: () => {
        const { order, windows } = stateRef.current
        if (order.some((id) => windows[id]?.minimized)) playSound("open")
        dispatch({ type: "showAll" })
      },
      cascadeAll: () => dispatch({ type: "cascadeAll" }),
    }),
    []
  )

  const activeId = useMemo(() => {
    for (let i = state.order.length - 1; i >= 0; i--) {
      const id = state.order[i]
      if (!state.windows[id]?.minimized) return id
    }
    return null
  }, [state.order, state.windows])

  const value = useMemo<WindowManager>(
    () => ({
      windows: state.windows,
      order: state.order,
      viewport: state.viewport,
      activeId,
      wallpaper,
      setWallpaper,
      ...actions,
    }),
    [state.windows, state.order, state.viewport, activeId, wallpaper, setWallpaper, actions]
  )

  return <WindowManagerContext.Provider value={value}>{children}</WindowManagerContext.Provider>
}

export function useWindowManager() {
  const ctx = useContext(WindowManagerContext)
  if (!ctx) throw new Error("useWindowManager must be used within WindowManagerProvider")
  return ctx
}

/** Screen rect of an element, for `open(id, params, origin)`. */
export function rectOf(el: Element | null | undefined): Rect | undefined {
  if (!el) return undefined
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}
