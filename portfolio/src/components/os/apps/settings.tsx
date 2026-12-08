import { WALLPAPERS } from "../app-meta"
import { useWindowManager } from "../window-manager"

export default function Settings() {
  const { wallpaper, setWallpaper } = useWindowManager()
  return (
    <div className="flex-1 p-4 flex flex-col gap-2">
      <h3 className="os-group-label">Desktop Picture</h3>
      <div className="os-group grid grid-cols-4 gap-3" role="radiogroup" aria-label="Desktop picture">
        {WALLPAPERS.map((wp) => {
          const selected = wp.id === wallpaper
          return (
            <button
              key={wp.id}
              role="radio"
              aria-checked={selected}
              onClick={() => setWallpaper(wp.id)}
              className="flex flex-col items-center gap-1.5 bg-transparent border-0 p-0"
            >
              <span
                className="relative block w-full aspect-[4/3] rounded-[3px] overflow-hidden"
                style={{
                  boxShadow: selected
                    ? "0 0 0 3px #3875d7, 0 1px 3px rgba(0,0,0,.4)"
                    : "0 0 0 1px rgba(0,0,0,.35), 0 1px 3px rgba(0,0,0,.3)",
                }}
              >
                <span className="os-wallpaper" data-wallpaper={wp.id} />
              </span>
              <span className="text-[11px]">{wp.name}</span>
            </button>
          )
        })}
      </div>
      <p className="text-[11px] text-[var(--os-text-dim)] mt-auto">Your choice is remembered on this browser.</p>
    </div>
  )
}
