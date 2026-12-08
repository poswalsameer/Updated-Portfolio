export type AppId =
  | "finder"
  | "about"
  | "experience"
  | "projects"
  | "openSource"
  | "photos"
  | "chess"
  | "skills"
  | "resume"
  | "terminal"
  | "settings"

export type AppMeta = {
  id: AppId
  title: string
  width: number
  height: number
  minWidth: number
  minHeight: number
  metal?: boolean
  /** Window hosts an iframe, which swallows clicks; inactive windows get a click shield. */
  embedsFrame?: boolean
  /** Extra names `open <name>` accepts in the terminal. */
  aliases?: string[]
}

export const APPS: Record<AppId, AppMeta> = {
  finder: { id: "finder", title: "Finder", width: 560, height: 330, minWidth: 380, minHeight: 240, aliases: ["folders", "files"] },
  about: { id: "about", title: "About Me", width: 440, height: 500, minWidth: 360, minHeight: 360, aliases: ["about", "about-me", "me", "sameer"] },
  experience: { id: "experience", title: "Work", width: 660, height: 560, minWidth: 460, minHeight: 360, aliases: ["work", "experience"] },
  projects: { id: "projects", title: "Projects", width: 780, height: 560, minWidth: 520, minHeight: 380 },
  openSource: { id: "openSource", title: "Open Source", width: 680, height: 520, minWidth: 460, minHeight: 340, aliases: ["open-source", "oss"] },
  photos: { id: "photos", title: "Gallery", width: 820, height: 600, minWidth: 520, minHeight: 380, metal: true, aliases: ["gallery", "photos"] },
  chess: { id: "chess", title: "Chess", width: 500, height: 290, minWidth: 440, minHeight: 260, metal: true },
  skills: { id: "skills", title: "Skills", width: 640, height: 540, minWidth: 420, minHeight: 320 },
  resume: { id: "resume", title: "Resume", width: 820, height: 900, minWidth: 480, minHeight: 360, embedsFrame: true, aliases: ["cv"] },
  terminal: { id: "terminal", title: "Terminal", width: 640, height: 420, minWidth: 380, minHeight: 220 },
  settings: { id: "settings", title: "Settings", width: 520, height: 330, minWidth: 420, minHeight: 300, aliases: ["preferences", "wallpaper"] },
}

export const APP_IDS = Object.keys(APPS) as AppId[]

export function findApp(name: string): AppId | null {
  const n = name.toLowerCase()
  for (const app of Object.values(APPS)) {
    if (app.id.toLowerCase() === n || app.title.toLowerCase() === n || app.aliases?.includes(n)) return app.id
  }
  return null
}

export type WallpaperId = "aqua" | "graphite" | "ocean" | "pinstripe"

export const WALLPAPERS: { id: WallpaperId; name: string }[] = [
  { id: "aqua", name: "Blue Swirl" },
  { id: "graphite", name: "Graphite" },
  { id: "ocean", name: "Ocean" },
  { id: "pinstripe", name: "Pinstripe" },
]

export const MENUBAR_HEIGHT = 22
/** Must match .os-dock height in os.css (64px, border included). Windows never extend below this line. */
export const DOCK_HEIGHT = 64
