import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { galleryImages } from "@/constants"
import { cloudinaryUrl } from "@/lib/utils"
import type { AppProps } from "./types"

export default function Photos({ params, nonce, active }: AppProps) {
  const [index, setIndex] = useState(0)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])
  const count = galleryImages.length

  useEffect(() => {
    const i = params?.index
    if (typeof i === "number" && i >= 0 && i < count) setIndex(i)
  }, [params, nonce, count])

  useEffect(() => {
    thumbRefs.current[index]?.scrollIntoView({ block: "nearest" })
  }, [index])

  const prev = () => setIndex((i) => (i - 1 + count) % count)
  const next = () => setIndex((i) => (i + 1) % count)

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest("input, textarea")) return
      if (e.key === "ArrowLeft") prev()
      if (e.key === "ArrowRight") next()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const image = galleryImages[index]

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="os-toolbar border-b-0">
        <div className="flex">
          <button className="os-bevel rounded-r-none" onClick={prev} aria-label="Previous photo">
            <ChevronLeft size={14} />
          </button>
          <button className="os-bevel rounded-l-none border-l-0" onClick={next} aria-label="Next photo">
            <ChevronRight size={14} />
          </button>
        </div>
        <span className="text-[12px] text-[var(--os-text-dim)]">Use ← → to browse</span>
      </div>

      <div className="flex-1 min-h-0 flex gap-2 px-2.5">
        <div className="os-panel os-scroll w-[136px] shrink-0 flex flex-col gap-2 p-2">
          {galleryImages.map((img, i) => (
            <button
              key={img.id}
              ref={(el) => {
                thumbRefs.current[i] = el
              }}
              onClick={() => setIndex(i)}
              aria-label={`Photo ${i + 1}`}
              aria-current={i === index}
              className="shrink-0 p-[3px] rounded-[4px] border-0"
              style={{ background: i === index ? "#3875d7" : "transparent" }}
            >
              <img
                src={cloudinaryUrl(img.url, "w_220,h_165")}
                alt=""
                loading="lazy"
                decoding="async"
                className="block w-full aspect-[4/3] object-cover shadow-[0_1px_3px_rgba(0,0,0,.4)]"
              />
            </button>
          ))}
        </div>

        <div className="relative flex-1 min-w-0 rounded-[5px] border border-black/40 bg-[linear-gradient(180deg,#5c5c5c,#3e3e3e)] shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)]">
          <img
            key={image.url}
            src={cloudinaryUrl(image.url, "w_1600,h_1200", "limit")}
            alt={image.alt}
            decoding="async"
            className="absolute inset-0 m-auto max-w-[calc(100%-28px)] max-h-[calc(100%-28px)] shadow-[0_4px_16px_rgba(0,0,0,.55)]"
          />
        </div>
      </div>

      <div className="os-statusbar">
        <span>
          {index + 1} of {count}
        </span>
      </div>
    </div>
  )
}
