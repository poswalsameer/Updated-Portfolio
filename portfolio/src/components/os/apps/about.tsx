import { description, education, experiences, socials } from "@/constants"
import { LogoMark } from "../icons"
import { useWindowManager } from "../window-manager"

const LINKS = [
  { id: "github", label: "GitHub", href: socials.github },
  { id: "twitter", label: "X", href: socials.twitter },
  { id: "linkedin", label: "LinkedIn", href: socials.linkedin },
  { id: "email", label: "Email", href: `mailto:${socials.email}` },
] as const

export default function About() {
  const { open } = useWindowManager()
  const current = experiences[0]
  const school = education[0]

  const rows = [
    { label: "Currently", value: `${current.title} at ${current.company}` },
    { label: "Education", value: `${school.description}, ${school.title} (${school.dateRange})` },
    { label: "Based in", value: "India" },
  ]

  return (
    <div className="os-scroll flex-1 flex flex-col items-center gap-4 px-6 pt-6 pb-5 text-center">
      <LogoMark size={64} />
      <div>
        <h1 className="text-[20px] font-bold">Sameer Poswal</h1>
        <p className="text-[12px] text-[var(--os-text-dim)]">
          {current.title} · <a href={current.link} target="_blank" rel="noopener noreferrer">{current.company}</a>
        </p>
      </div>

      <p className="os-selectable text-[12px] leading-relaxed max-w-[340px]">{description}</p>

      <div className="os-group w-full text-left text-[11px]">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="font-bold text-right text-[#333]">{row.label}</dt>
              <dd className="os-selectable">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex gap-2 flex-wrap justify-center">
        {LINKS.map((link) => (
          <a
            key={link.id}
            className="os-bevel"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: "none" }}
          >
            {link.label}
          </a>
        ))}
      </div>

      <button className="os-button is-default is-pulsing mt-auto" onClick={() => open("resume")}>
        View Resume
      </button>
    </div>
  )
}
