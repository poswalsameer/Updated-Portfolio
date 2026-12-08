import { useEffect, useMemo, useRef, useState } from "react"
import { projects } from "@/constants"
import { cn } from "@/lib/utils"
import type { AppProps } from "./types"

type Sort = "none" | "ascending" | "descending"

export default function Projects({ params, nonce }: AppProps) {
  const [selected, setSelected] = useState(projects[0].title)
  const [sort, setSort] = useState<Sort>("none")
  const tableRef = useRef<HTMLTableSectionElement>(null)

  useEffect(() => {
    const wanted = params?.project
    if (typeof wanted !== "string") return
    const match = projects.find((p) => p.title.toLowerCase() === wanted.toLowerCase())
    if (match) setSelected(match.title)
  }, [params, nonce])

  const rows = useMemo(() => {
    if (sort === "none") return projects
    const sorted = [...projects].sort((a, b) => a.title.localeCompare(b.title))
    return sort === "ascending" ? sorted : sorted.reverse()
  }, [sort])

  const project = projects.find((p) => p.title === selected) ?? projects[0]

  const cycleSort = () =>
    setSort((s) => (s === "none" ? "ascending" : s === "ascending" ? "descending" : "none"))

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Enter") return
    e.preventDefault()
    const i = rows.findIndex((r) => r.title === selected)
    if (e.key === "Enter") {
      window.open(rows[i].link, "_blank", "noopener,noreferrer")
      return
    }
    const next = e.key === "ArrowDown" ? Math.min(rows.length - 1, i + 1) : Math.max(0, i - 1)
    setSelected(rows[next].title)
  }

  return (
    <>
      <div className="os-panel os-scroll m-3 mb-0 shrink-0 max-h-[42%] border-[#8f8f8f]">
        <table className="os-table">
          <colgroup>
            <col style={{ width: "26%" }} />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th aria-sort={sort}>
                <button onClick={cycleSort}>
                  Name
                  <span aria-hidden="true">{sort === "ascending" ? "▲" : sort === "descending" ? "▼" : ""}</span>
                </button>
              </th>
              <th>Built with</th>
            </tr>
          </thead>
          <tbody ref={tableRef} className="os-stripes outline-none" tabIndex={0} onKeyDown={onKeyDown} aria-label="Projects">
            {rows.map((p) => (
              <tr
                key={p.title}
                aria-selected={p.title === selected}
                className={cn(p.title === selected && "os-row-selected")}
                onPointerDown={() => setSelected(p.title)}
                onDoubleClick={() => window.open(p.link, "_blank", "noopener,noreferrer")}
              >
                <td className="font-bold">{p.title}</td>
                <td>{p.technologies.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="os-scroll flex-1 min-h-0 px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[16px] font-bold mr-auto">{project.title}</h2>
          <a className="os-button" href={project.github} target="_blank" rel="noopener noreferrer">
            Source
          </a>
          <a className="os-button is-default is-pulsing" href={project.link} target="_blank" rel="noopener noreferrer">
            Visit
          </a>
        </div>
        <ul className="os-selectable list-disc pl-5 flex flex-col gap-1.5 text-[12px] leading-relaxed marker:text-[#8a8a8a]">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span key={tech} className="os-chip">{tech}</span>
          ))}
        </div>
      </div>

      <div className="os-statusbar">
        <span>{projects.length} items</span>
        <span className="text-[#777]">Double-click a project to visit it</span>
      </div>
    </>
  )
}
