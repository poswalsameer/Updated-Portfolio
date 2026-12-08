import { memo } from "react"
import type { AppId } from "../app-meta"
import type { AppProps } from "./types"
import About from "./about"
import Chess from "./chess"
import Experience from "./experience"
import Finder from "./finder"
import OpenSource from "./open-source"
import Photos from "./photos"
import Projects from "./projects"
import Resume from "./resume"
import Settings from "./settings"
import Skills from "./skills"
import Terminal from "./terminal"

const COMPONENTS: Record<AppId, React.ComponentType<AppProps>> = {
  finder: Finder,
  about: About,
  experience: Experience,
  projects: Projects,
  openSource: OpenSource,
  photos: Photos,
  chess: Chess,
  skills: Skills,
  resume: Resume,
  terminal: Terminal,
  settings: Settings,
}

function AppContent({ id, ...props }: AppProps & { id: AppId }) {
  const Component = COMPONENTS[id]
  return <Component {...props} />
}

export default memo(AppContent)
