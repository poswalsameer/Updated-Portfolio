"use client"

import { useEffect, useState } from "react"
import { AnimatePresence } from "framer-motion"
import AppContent from "./apps"
import { APP_IDS, findApp } from "./app-meta"
import DesktopIcons from "./desktop-icons"
import Dock from "./dock"
import { LogoMark } from "./icons"
import MenuBar from "./menu-bar"
import OsWindow from "./window"
import { WindowManagerProvider, useWindowManager } from "./window-manager"
import { playSound, preloadSounds, soundForTarget, unlockSound } from "./sound"
import "./os.css"

const MIN_DESKTOP_WIDTH = 1024

type Viewport = { w: number; h: number }

function useViewport() {
  const [viewport, setViewport] = useState<Viewport | null>(null)
  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.innerHeight })
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])
  return viewport
}

function Desktop() {
  const wm = useWindowManager()

  // Open windows named in ?open=projects,terminal, otherwise start with About.
  useEffect(() => {
    const requested = (new URLSearchParams(window.location.search).get("open") ?? "")
      .split(",")
      .map((name) => findApp(name.trim()))
      .filter((id): id is NonNullable<typeof id> => !!id)
    const ids = requested.length ? Array.from(new Set(requested)) : (["about"] as const)
    ids.forEach((id) => wm.open(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Decode sounds now so the first click is heard. Browsers only allow audio
  // to start after a gesture; a key press counts too.
  useEffect(() => {
    preloadSounds()
    window.addEventListener("keydown", unlockSound, { once: true })
    return () => window.removeEventListener("keydown", unlockSound)
  }, [])

  return (
    <div
      className="os-root"
      // Press feedback on the way down, like a physical button.
      onPointerDownCapture={(e) => {
        unlockSound()
        const sound = soundForTarget(e.target as HTMLElement)
        if (sound) playSound(sound)
      }}
    >
      <div className="os-wallpaper" data-wallpaper={wm.wallpaper} />
      <DesktopIcons />

      {/* Stable DOM order (stacking is done with z-index), so iframes never reload on focus. */}
      <AnimatePresence>
        {APP_IDS.filter((id) => wm.windows[id]).map((id) => {
          const win = wm.windows[id]!
          const active = wm.activeId === id
          return (
            <OsWindow key={id} win={win} active={active} zIndex={10 + wm.order.indexOf(id)}>
              <AppContent id={id} params={win.params} nonce={win.nonce} active={active} />
            </OsWindow>
          )
        })}
      </AnimatePresence>

      <Dock />
      <MenuBar />
    </div>
  )
}

function StartupScreen() {
  return (
    <div className="os-root os-startup" role="status" aria-label="Loading">
      <LogoMark size={56} />
      <div className="os-progress is-indeterminate w-[168px]" />
    </div>
  )
}

function DesktopOnlyNotice() {
  return (
    <div className="os-root">
      <div className="os-wallpaper" data-wallpaper="aqua" />
      <div className="os-gate">
        <div className="os-window relative w-full max-w-[340px]" role="alertdialog" aria-labelledby="os-gate-title">
          <div className="flex flex-col items-center gap-3 px-6 py-6 text-center">
            <LogoMark size={52} />
            <h1 id="os-gate-title" className="text-[15px] font-bold">
              Best viewed on a desktop
            </h1>
            <p className="text-[12px] text-[var(--os-text-dim)] leading-relaxed">
              This version of the portfolio needs a larger screen. The regular site works everywhere.
            </p>
            <a className="os-button is-default is-pulsing mt-1" href="/">
              Go to sameerposwal.in
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function OsDesktop() {
  const viewport = useViewport()

  // Shown for the instant before the desktop knows the screen size: a neutral
  // pinstripe startup screen, so it never clashes with the visitor's theme or wallpaper.
  if (!viewport) return <StartupScreen />

  if (viewport.w < MIN_DESKTOP_WIDTH) return <DesktopOnlyNotice />

  return (
    <WindowManagerProvider viewport={viewport}>
      <Desktop />
    </WindowManagerProvider>
  )
}
