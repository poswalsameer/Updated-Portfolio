/**
 * Icons. App and file icons are from the Crystal Clear (Everaldo Coelho) and
 * Nuvola (David Vignoni) sets, both LGPL-2.1, see public/os-icons/NOTICE.md.
 * No Apple artwork is used.
 * Brand links use each brand's own mark.
 */
import Image from "next/image"
import { GithubSvg, LinkedinSvg, TwitterSvg } from "@/components/svgs"
import type { AppId } from "./app-meta"

function IconImage({ name, size }: { name: string; size?: number }) {
  return (
    <span className="os-icon" style={size ? { width: size, height: size } : undefined}>
      <Image src={`/os-icons/${name}.png`} alt="" width={128} height={128} unoptimized draggable={false} />
    </span>
  )
}

const FOLDER_APPS: AppId[] = ["experience", "projects", "openSource", "photos", "skills"]

const APP_ICONS: Partial<Record<AppId, string>> = {
  finder: "finder",
  chess: "chess",
  settings: "settings",
  terminal: "terminal",
}

export function FolderIcon({ size }: { size?: number }) {
  return <IconImage name="folder" size={size} />
}

export function AppIcon({ id, size }: { id: AppId; size?: number }) {
  if (FOLDER_APPS.includes(id)) return <FolderIcon size={size} />
  return <IconImage name={APP_ICONS[id] ?? "document"} size={size} />
}

export type LinkId = "github" | "twitter" | "linkedin" | "email"

export function LinkIcon({ id, size }: { id: LinkId; size?: number }) {
  if (id === "email") return <IconImage name="mail" size={size} />
  const mark = {
    github: <GithubSvg />,
    twitter: <TwitterSvg />,
    linkedin: <LinkedinSvg />,
  }[id]
  return (
    <span className="os-icon" style={size ? { width: size, height: size } : undefined}>
      <span className={`os-brand is-${id}`}>{mark}</span>
    </span>
  )
}

/** The "S" mark used in the menu bar and About window. */
export function LogoMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="os-logo-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd0ff" />
          <stop offset="0.48" stopColor="#3f8be6" />
          <stop offset="0.52" stopColor="#1f63c9" />
          <stop offset="1" stopColor="#5aa8f5" />
        </linearGradient>
      </defs>
      <text
        x="16"
        y="26"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="bold"
        fontSize="30"
        fill="url(#os-logo-fill)"
        stroke="#174a9a"
        strokeWidth="0.8"
      >
        S
      </text>
    </svg>
  )
}
