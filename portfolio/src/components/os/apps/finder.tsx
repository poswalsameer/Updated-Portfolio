import { useState } from "react"
import { APPS, AppId } from "../app-meta"
import { AppIcon } from "../icons"
import { rectOf, useWindowManager } from "../window-manager"

export const FOLDERS: AppId[] = ["experience", "projects", "openSource", "photos", "skills"]

/** Icon view of the portfolio folders; each folder opens in its own window. */
export default function Finder() {
  const { open } = useWindowManager()
  const [selected, setSelected] = useState<AppId | null>(null)

  return (
    <>
      <div
        className="os-scroll flex-1 min-h-0 bg-white"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) setSelected(null)
        }}
      >
        <div
          className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-y-4 p-5"
          role="listbox"
          aria-label="Folders"
        >
          {FOLDERS.map((id) => (
            <button
              key={id}
              role="option"
              aria-selected={selected === id}
              className="os-desk-icon is-light"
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
      </div>
      <div className="os-statusbar">
        <span>{FOLDERS.length} items</span>
        <span className="text-[#777]">Double-click a folder to open it</span>
      </div>
    </>
  )
}
