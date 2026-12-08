/**
 * A read-only, in-memory filesystem built from the portfolio constants.
 * Nothing here touches the real machine; every "file" is a string.
 */
import { description, education, experiences, galleryImages, openSource, projects, resume, skills, socials } from "@/constants"
import type { AppId } from "../../app-meta"
import type { AppParams } from "../../window-manager"

export type OpenTarget = { app: AppId; params?: AppParams } | { url: string }

export type FsFile = { kind: "file"; name: string; content: string; binary?: boolean; open?: OpenTarget }
export type FsDir = { kind: "dir"; name: string; children: FsNode[]; open?: OpenTarget }
export type FsNode = FsFile | FsDir

export const HOME_PATH = ["home", "sameer"]

const file = (name: string, content: string, open?: OpenTarget, binary?: boolean): FsFile => ({
  kind: "file",
  name,
  content,
  open,
  binary,
})
const dir = (name: string, children: FsNode[], open?: OpenTarget): FsDir => ({
  kind: "dir",
  name,
  children: [...children].sort((a, b) => a.name.localeCompare(b.name)),
  open,
})

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

const bullets = (points: string[]) => points.map((p) => `  - ${p}`).join("\n")

function buildHome(): FsDir {
  const about = [
    "Sameer Poswal",
    `${experiences[0].title} at ${experiences[0].company}`,
    "",
    description,
    "",
    "Run `cat contact.txt` to get in touch.",
  ].join("\n")

  const contact = [
    `email     ${socials.email}`,
    `github    ${socials.github}`,
    `twitter   ${socials.twitter}`,
    `linkedin  ${socials.linkedin}`,
    "",
    "Tip: `open github` opens a link in a new tab.",
  ].join("\n")

  const educationTxt = education
    .map((e) => `${e.title}\n${e.description}\n${e.dateRange}`)
    .join("\n\n")

  const experienceFiles = experiences.map((e) =>
    file(
      `${slug(e.company)}.md`,
      [`# ${e.title} at ${e.company}`, e.dateRange, e.link, "", bullets(e.points), "", `Stack: ${e.technologies.join(", ")}`].join(
        "\n"
      ),
      { app: "experience", params: { company: e.company } }
    )
  )

  const projectFiles = projects.map((p) =>
    file(
      `${slug(p.title)}.md`,
      [`# ${p.title}`, `live    ${p.link}`, `source  ${p.github}`, "", bullets(p.points), "", `Stack: ${p.technologies.join(", ")}`].join(
        "\n"
      ),
      { app: "projects", params: { project: p.title } }
    )
  )

  const ossFiles = openSource.map((repo) =>
    file(
      `${slug(repo.title)}.md`,
      [`# ${repo.title}`, "", ...repo.contributions.map((c) => `  - ${c.description}\n    ${c.link}`)].join("\n"),
      { app: "openSource", params: { repo: repo.title } }
    )
  )

  const photoFiles = galleryImages.map((img, i) =>
    file(`img-${String(i + 1).padStart(2, "0")}.jpg`, img.url, { app: "photos", params: { index: i } }, true)
  )

  return dir("sameer", [
    file("about.txt", about, { app: "about" }),
    file("contact.txt", contact),
    file("education.txt", educationTxt),
    file("resume.gdoc", `Resume (Google Doc, read-only)\n${resume.url}\n\nRun \`open resume.gdoc\` to view it.`, { app: "resume" }),
    file("skills.txt", skills.join("\n"), { app: "skills" }),
    dir("work", experienceFiles, { app: "experience" }),
    dir("open-source", ossFiles, { app: "openSource" }),
    dir("gallery", photoFiles, { app: "photos" }),
    dir("projects", projectFiles, { app: "projects" }),
  ])
}

export const ROOT: FsDir = dir("", [dir("home", [buildHome()])])

/** Resolve a path string against the cwd. Returns absolute segments, or null if it doesn't exist. */
export function resolvePath(cwd: string[], input: string): string[] | null {
  let segs: string[]
  let rest = input
  if (rest === "~" || rest.startsWith("~/")) {
    segs = [...HOME_PATH]
    rest = rest.slice(1)
  } else if (rest.startsWith("/")) {
    segs = []
  } else {
    segs = [...cwd]
  }
  for (const part of rest.split("/")) {
    if (!part || part === ".") continue
    if (part === "..") segs.pop()
    else segs.push(part)
  }
  return getNode(segs) ? segs : null
}

export function getNode(segs: string[]): FsNode | null {
  let node: FsNode = ROOT
  for (const seg of segs) {
    if (node.kind !== "dir") return null
    const child: FsNode | undefined = node.children.find((c) => c.name === seg)
    if (!child) return null
    node = child
  }
  return node
}

export function formatPath(segs: string[]): string {
  const isHome = HOME_PATH.every((s, i) => segs[i] === s)
  if (isHome) {
    const rest = segs.slice(HOME_PATH.length)
    return rest.length ? `~/${rest.join("/")}` : "~"
  }
  return "/" + segs.join("/")
}

export function absolutePath(segs: string[]): string {
  return "/" + segs.join("/")
}
