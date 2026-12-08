import { resume } from "@/constants"

export default function Resume() {
  return (
    <>
      <div className="os-toolbar">
        <span className="text-[12px] text-[var(--os-text-dim)]">Sameer Poswal — Resume</span>
        <a
          className="os-button ml-auto"
          href={resume.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open in New Tab
        </a>
      </div>
      <iframe
        src={resume.embedUrl}
        title="Sameer Poswal's resume"
        className="flex-1 min-h-0 w-full border-0 bg-white"
        loading="lazy"
      />
      <div className="os-statusbar">
        <span>Read-only · Google Docs</span>
      </div>
    </>
  )
}
