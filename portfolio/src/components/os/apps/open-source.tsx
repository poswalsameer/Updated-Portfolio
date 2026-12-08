import { useEffect, useState } from "react"
import { openSource } from "@/constants"
import { cn } from "@/lib/utils"
import { FolderIcon } from "../icons"
import type { AppProps } from "./types"

const prNumber = (link: string) => link.match(/\/pull\/(\d+)/)?.[1]
const total = openSource.reduce((n, repo) => n + repo.contributions.length, 0)

export default function OpenSource({ params, nonce }: AppProps) {
  const [selected, setSelected] = useState(openSource[0].contributions[0].link)
  const [openRepos, setOpenRepos] = useState<Set<string>>(() => new Set([openSource[0].title]))

  useEffect(() => {
    const repo = params?.repo
    if (typeof repo !== "string") return
    const match = openSource.find((r) => r.title.toLowerCase() === repo.toLowerCase())
    if (!match) return
    setOpenRepos((prev) => new Set(prev).add(match.title))
    setSelected(match.contributions[0].link)
  }, [params, nonce])

  const toggle = (title: string, isOpen: boolean) =>
    setOpenRepos((prev) => {
      const next = new Set(prev)
      if (isOpen) next.add(title)
      else next.delete(title)
      return next
    })

  const current = openSource
    .flatMap((repo) => repo.contributions.map((c) => ({ repo: repo.title, ...c })))
    .find((c) => c.link === selected)

  return (
    <>
      <div className="os-panel os-scroll os-tree flex-1 min-h-0 m-3 mb-0 text-[12px]">
        {openSource.map((repo) => (
          <details
            key={repo.title}
            open={openRepos.has(repo.title)}
            onToggle={(e) => toggle(repo.title, (e.currentTarget as HTMLDetailsElement).open)}
          >
            <summary className="font-bold">
              <span className="os-disclosure" />
              <span className="w-4 h-4 inline-block"><FolderIcon /></span>
              {repo.title}
              <span className="font-normal text-[#777]">({repo.contributions.length})</span>
            </summary>
            <div className="os-stripes">
              {repo.contributions.map((c) => (
                <div
                  key={c.link}
                  role="option"
                  aria-selected={c.link === selected}
                  className={cn("flex gap-3 pl-[42px] pr-3 py-[3px]", c.link === selected && "os-row-selected")}
                  onPointerDown={() => setSelected(c.link)}
                  onDoubleClick={() => window.open(c.link, "_blank", "noopener,noreferrer")}
                >
                  <span className="w-10 shrink-0 tabular-nums opacity-80">#{prNumber(c.link)}</span>
                  <span className="truncate">{c.description}</span>
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>

      {current && (
        <div className="flex items-start gap-3 px-4 py-3">
          <p className="os-selectable flex-1 text-[12px] leading-relaxed">
            <span className="font-bold">{current.repo} #{prNumber(current.link)}</span> — {current.description}
          </p>
          <a className="os-button is-default" href={current.link} target="_blank" rel="noopener noreferrer">
            Open Pull Request
          </a>
        </div>
      )}

      <div className="os-statusbar">
        <span>{openSource.length} repositories, {total} contributions</span>
      </div>
    </>
  )
}
