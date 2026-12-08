"use client"

import { useEffect, useState } from "react"
import { APPS, AppId, DOCK_HEIGHT, MENUBAR_HEIGHT } from "./app-meta"
import { FOLDERS } from "./apps/finder"
import { AppIcon } from "./icons"
import { rectOf, useWindowManager } from "./window-manager"

const ITEMS: AppId[] = ["resume", ...FOLDERS]
const ROW_HEIGHT = 96
const TOP_GAP = 14

/** Files down the right edge: click to select, double-click (or Enter) to open. Apps live in the dock. */
export default function DesktopIcons() {
  const { open, viewport } = useWindowManager()
  const [selected, setSelected] = useState<AppId | null>(null)

  useEffect(() => {
    const clear = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".os-desk-icon")) setSelected(null)
    }
    document.addEventListener("pointerdown", clear)
    return () => document.removeEventListener("pointerdown", clear)
  }, [])

  // Fill the right edge top to bottom, then wrap into a new column to the left.
  const available = viewport.h - MENUBAR_HEIGHT - DOCK_HEIGHT - TOP_GAP
  const rows = Math.max(1, Math.min(ITEMS.length, Math.floor(available / ROW_HEIGHT)))

  return (
    <div
      className="absolute right-3 grid grid-flow-col gap-x-1"
      style={{
        top: MENUBAR_HEIGHT + TOP_GAP,
        gridTemplateRows: `repeat(${rows}, ${ROW_HEIGHT}px)`,
        direction: "rtl",
      }}
      role="listbox"
      aria-label="Desktop"
    >
      {ITEMS.map((id) => (
        <button
          key={id}
          role="option"
          aria-selected={selected === id}
          className="os-desk-icon"
          style={{ direction: "ltr" }}
          // Select on press, like the real desktop; open grows out of the icon.
          onPointerDown={() => setSelected(id)}
          onFocus={() => setSelected(id)}
          onDoubleClick={(e) => open(id, undefined, rectOf(e.currentTarget.querySelector(".os-desk-icon-art")))}
          onKeyDown={(e) => {
            if (e.key === "Enter") open(id, undefined, rectOf(e.currentTarget.querySelector(".os-desk-icon-art")))
          }}
        >
          <span className="os-desk-icon-art">
            <AppIcon id={id} />
          </span>
          <span className="os-desk-icon-label">{APPS[id].title}</span>
        </button>
      ))}
    </div>
  )
}
