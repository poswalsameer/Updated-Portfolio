"use client"

import { useEffect, useRef, useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import { socials } from "@/constants"
import { APPS, APP_IDS, WALLPAPERS } from "./app-meta"
import { LogoMark } from "./icons"
import { setSoundEnabled, useSoundEnabled } from "./sound"
import { useWindowManager } from "./window-manager"

type MenuEntry =
  | { label: string; onSelect?: () => void; href?: string; external?: boolean; disabled?: boolean; checked?: boolean }
  | "separator"

type Menu = { id: string; label: React.ReactNode; ariaLabel?: string; isApp?: boolean; items: MenuEntry[] }

function SoundToggle() {
  const on = useSoundEnabled()
  const Icon = on ? Volume2 : VolumeX
  return (
    <button
      className="os-menubar-icon"
      onClick={() => setSoundEnabled(!on)}
      aria-label={on ? "Mute interface sounds" : "Unmute interface sounds"}
      aria-pressed={!on}
      title={on ? "Sounds on" : "Sounds off"}
    >
      <Icon size={15} strokeWidth={2} aria-hidden="true" />
    </button>
  )
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(t)
  }, [])
  if (!now) return null
  const label = now.toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  })
  return (
    <time dateTime={now.toISOString()} title="India Standard Time">
      {label}
    </time>
  )
}

export default function MenuBar() {
  const wm = useWindowManager()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  // Set when a menu is opened from the keyboard, so its first item gets focus.
  const focusFirstItem = useRef(false)

  useEffect(() => {
    if (!openMenu || !focusFirstItem.current) return
    focusFirstItem.current = false
    barRef.current?.querySelector<HTMLElement>(".os-menu .os-menu-item:not(:disabled)")?.focus()
  }, [openMenu])

  const triggers = () => Array.from(barRef.current?.querySelectorAll<HTMLElement>(".os-menubar-item") ?? [])
  const openFromKeyboard = (id: string) => {
    focusFirstItem.current = true
    setOpenMenu(id)
  }
  const closeAndRefocus = (id: string) => {
    setOpenMenu(null)
    barRef.current?.querySelector<HTMLElement>(`[data-menu-id="${id}"]`)?.focus()
  }

  useEffect(() => {
    if (!openMenu) return
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenMenu(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null)
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [openMenu])

  const active = wm.activeId
  const activeTitle = active ? APPS[active].title : "Desktop"

  const menus: Menu[] = [
    {
      id: "logo",
      label: <LogoMark size={17} />,
      ariaLabel: "Main menu",
      items: [
        { label: "About Sameer", onSelect: () => wm.open("about") },
        "separator",
        { label: "Settings…", onSelect: () => wm.open("settings") },
        "separator",
        { label: "Back to sameerposwal.in", href: "/" },
      ],
    },
    {
      id: "app",
      label: activeTitle,
      isApp: true,
      items: [
        { label: `Hide ${activeTitle}`, disabled: !active, onSelect: () => active && wm.minimize(active) },
        { label: `Close ${activeTitle}`, disabled: !active, onSelect: () => active && wm.close(active) },
      ],
    },
    {
      id: "go",
      label: "Go",
      items: APP_IDS.map((id) => ({ label: APPS[id].title, onSelect: () => wm.open(id) })),
    },
    {
      id: "view",
      label: "View",
      items: WALLPAPERS.map((wp) => ({
        label: `${wp.name} Wallpaper`,
        checked: wm.wallpaper === wp.id,
        onSelect: () => wm.setWallpaper(wp.id),
      })),
    },
    {
      id: "window",
      label: "Window",
      items: [
        { label: "Minimize", disabled: !active, onSelect: () => active && wm.minimize(active) },
        { label: "Zoom", disabled: !active, onSelect: () => active && wm.toggleZoom(active) },
        "separator",
        { label: "Minimize All", disabled: !wm.order.length, onSelect: wm.minimizeAll },
        { label: "Bring All to Front", disabled: !wm.order.length, onSelect: wm.showAll },
        { label: "Cascade Windows", disabled: !wm.order.length, onSelect: wm.cascadeAll },
        ...(wm.order.length ? (["separator"] as MenuEntry[]) : []),
        ...[...wm.order]
          .sort((a, b) => APPS[a].title.localeCompare(APPS[b].title))
          .map((id) => ({
            label: wm.windows[id]?.minimized ? `${APPS[id].title} (minimized)` : APPS[id].title,
            checked: id === active,
            onSelect: () => wm.open(id),
          })),
      ],
    },
    {
      id: "help",
      label: "Help",
      items: [
        { label: "Terminal Commands", onSelect: () => wm.open("terminal", { run: "help" }) },
        { label: "Email Sameer", href: `mailto:${socials.email}`, external: true },
      ],
    },
  ]

  return (
    <div className="os-menubar" ref={barRef} role="menubar">
      {menus.map((menu) => {
        const isOpen = openMenu === menu.id
        return (
          <div key={menu.id} className="relative flex">
            <button
              className={`os-menubar-item${menu.isApp ? " is-app" : ""}`}
              data-menu-id={menu.id}
              data-open={isOpen}
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-label={menu.ariaLabel}
              onPointerDown={(e) => {
                e.preventDefault()
                setOpenMenu(isOpen ? null : menu.id)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
                  e.preventDefault()
                  openFromKeyboard(menu.id)
                } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault()
                  const all = triggers()
                  const i = all.indexOf(e.currentTarget)
                  all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]?.focus()
                }
              }}
              onPointerEnter={() => {
                if (openMenu && openMenu !== menu.id) setOpenMenu(menu.id)
              }}
            >
              {menu.label}
            </button>
            {isOpen && (
              <div
                className="os-menu"
                role="menu"
                aria-label={typeof menu.label === "string" ? menu.label : menu.ariaLabel}
                onKeyDown={(e) => {
                  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(".os-menu-item:not(:disabled)"))
                  const i = items.indexOf(document.activeElement as HTMLElement)
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault()
                    const step = e.key === "ArrowDown" ? 1 : -1
                    items[(i + step + items.length) % items.length]?.focus()
                  } else if (e.key === "Home" || e.key === "End") {
                    e.preventDefault()
                    items[e.key === "Home" ? 0 : items.length - 1]?.focus()
                  } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault()
                    const ids = menus.map((m) => m.id)
                    const next = ids[(ids.indexOf(menu.id) + (e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length]
                    openFromKeyboard(next)
                  } else if (e.key === "Escape") {
                    e.preventDefault()
                    e.stopPropagation()
                    closeAndRefocus(menu.id)
                  } else if (e.key === "Tab") {
                    setOpenMenu(null)
                  }
                }}
              >
                {menu.items.map((item, i) => {
                  if (item === "separator") return <div key={i} className="os-menu-sep" role="separator" />
                  const content = (
                    <>
                      {item.checked && <span className="os-menu-check" aria-hidden="true">✓</span>}
                      {item.label}
                    </>
                  )
                  if (item.href) {
                    return (
                      <a
                        key={i}
                        role="menuitem"
                        className="os-menu-item"
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        style={{ color: "inherit", textDecoration: "none" }}
                        onClick={() => setOpenMenu(null)}
                      >
                        {content}
                      </a>
                    )
                  }
                  return (
                    <button
                      key={i}
                      role={item.checked !== undefined ? "menuitemcheckbox" : "menuitem"}
                      aria-checked={item.checked}
                      className="os-menu-item"
                      disabled={item.disabled}
                      onClick={() => {
                        setOpenMenu(null)
                        item.onSelect?.()
                      }}
                    >
                      {content}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}

      <div className="os-menubar-right">
        <SoundToggle />
        <Clock />
      </div>
    </div>
  )
}
