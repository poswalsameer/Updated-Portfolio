import { galleryImages } from "@/constants"
import { cloudinaryUrl } from "@/lib/utils"

export default function Gallery() {
  return (
    <div className="w-full flex flex-col gap-y-8">
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {galleryImages.map((image) => (
          <div
            key={image.id}
            className="group relative aspect-[4/3] w-full overflow-hidden bg-zinc-900 border border-zinc-800"
          >
            <img
              src={cloudinaryUrl(image.url, "w_800,h_600")}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    </div>
  )
}