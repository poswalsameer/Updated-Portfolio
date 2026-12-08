import { useEffect, useState } from "react"
import { experiences } from "@/constants"
import type { AppProps } from "./types"

export default function Experience({ params, nonce }: AppProps) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const company = params?.company
    if (typeof company !== "string") return
    const i = experiences.findIndex((e) => e.company.toLowerCase() === company.toLowerCase())
    if (i >= 0) setIndex(i)
  }, [params, nonce])

  const exp = experiences[index]

  return (
    <div className="flex-1 min-h-0 flex flex-col px-4 pt-4 pb-4">
      <div className="os-tabs" role="tablist" aria-label="Companies">
        {experiences.map((e, i) => (
          <button
            key={e.company}
            role="tab"
            className="os-tab"
            aria-selected={i === index}
            onClick={() => setIndex(i)}
            onKeyDown={(ev) => {
              if (ev.key === "ArrowRight") setIndex((index + 1) % experiences.length)
              if (ev.key === "ArrowLeft") setIndex((index - 1 + experiences.length) % experiences.length)
            }}
          >
            {e.company}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="os-group flex-1 min-h-0 flex flex-col gap-3 pt-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[15px] font-bold">
            {exp.title}{" "}
            <span className="font-normal text-[var(--os-text-dim)]">
              at{" "}
              <a href={exp.link} target="_blank" rel="noopener noreferrer">
                {exp.company}
              </a>
            </span>
          </h2>
          <span className="text-[11px] text-[var(--os-text-dim)] whitespace-nowrap">{exp.dateRange}</span>
        </div>

        <div className="os-panel os-scroll flex-1 min-h-0 px-4 py-3">
          <ul className="os-selectable list-disc pl-4 flex flex-col gap-2 text-[12px] leading-relaxed marker:text-[#8a8a8a]">
            {exp.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {exp.technologies.map((tech) => (
            <span key={tech} className="os-chip">{tech}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
