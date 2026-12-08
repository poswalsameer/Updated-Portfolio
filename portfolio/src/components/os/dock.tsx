"use client"

import { useRef } from "react"
import { MotionValue, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { socials } from "@/constants"
import { APPS, AppId } from "./app-meta"
import { AppIcon, LinkIcon, LinkId } from "./icons"
import { rectOf, useWindowManager } from "./window-manager"

const BASE = 46
const MAGNIFIED = 70
const DISTANCE = 120

const DOCK_APPS: AppId[] = ["finder", "chess", "settings", "terminal"]

const DOCK_LINKS: { id: LinkId; label: string; href: string }[] = [
  { id: "github", label: "GitHub", href: socials.github },
  { id: "twitter", label: "X", href: socials.twitter },
  { id: "linkedin", label: "LinkedIn", href: socials.linkedin },
  { id: "email", label: "Email", href: `mailto:${socials.email}` },
]

function useMagnify(mouseX: MotionValue<number>) {
  const ref = useRef<HTMLElement>(null)
  const distance = useTransform(mouseX, (x) => {
    const b = ref.current?.getBoundingClientRect()
    return b ? x - b.left - b.width / 2 : Infinity
  })
  const target = useTransform(distance, [-DISTANCE, 0, DISTANCE], [BASE, MAGNIFIED, BASE], { clamp: true })
  const size = useSpring(target, { mass: 0.1, stiffness: 420, damping: 26 })
  // Reduced motion: icons stay put instead of swelling under the pointer.
  const reduceMotion = useReducedMotion()
  return { ref, size: reduceMotion ? BASE : size }
}

function DockApp({ id, mouseX }: { id: AppId; mouseX: MotionValue<number> }) {
  const { windows, open, activeId, minimize } = useWindowManager()
  const { ref, size } = useMagnify(mouseX)
  const running = !!windows[id]
  return (
    <motion.button
      ref={ref as React.RefObject<HTMLButtonElement>}
      className="os-dock-item"
      style={{ width: size, height: size }}
      aria-label={`${APPS[id].title}${running ? " (open)" : ""}`}
      onClick={(e) => {
        // Clicking the front app's icon tucks it away, like the real thing.
        if (activeId === id) minimize(id)
        else open(id, undefined, rectOf(e.currentTarget.querySelector(".os-icon")))
      }}
    >
      <AppIcon id={id} />
      <span className="os-dock-label">{APPS[id].title}</span>
      {running && <span className="os-dock-running" aria-hidden="true" />}
    </motion.button>
  )
}

function DockLink({ link, mouseX }: { link: (typeof DOCK_LINKS)[number]; mouseX: MotionValue<number> }) {
  const { ref, size } = useMagnify(mouseX)
  return (
    <motion.a
      ref={ref as React.RefObject<HTMLAnchorElement>}
      className="os-dock-item"
      style={{ width: size, height: size }}
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={link.label}
    >
      <LinkIcon id={link.id} />
      <span className="os-dock-label">{link.label}</span>
    </motion.a>
  )
}

export default function Dock() {
  const mouseX = useMotionValue(Infinity)
  return (
    <nav
      className="os-dock"
      aria-label="Dock"
      onMouseMove={(e) => mouseX.set(e.clientX)}
      onMouseLeave={() => mouseX.set(Infinity)}
    >
      {DOCK_APPS.map((id) => (
        <DockApp key={id} id={id} mouseX={mouseX} />
      ))}
      <span className="os-dock-divider" aria-hidden="true" />
      {DOCK_LINKS.map((link) => (
        <DockLink key={link.id} link={link} mouseX={mouseX} />
      ))}
    </nav>
  )
}
