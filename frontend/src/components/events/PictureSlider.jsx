import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const arrowStyle = "absolute top-3 flex size-11 items-center justify-center bg-black/50 text-white rounded-md cursor-pointer transition duration-200 hover:brightness-50 sm:top-1/2 sm:-translate-y-1/2";

export default function PictureSlider({ images, index, alt, onChange, children }) {
  return (
    <>
      {images.map((src, i) => (
        <img
          key={i}
          src={src}
          alt={alt}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {children}
      {images.length > 1 && (
        <>
          <button
            type="button"
            title="Previous picture"
            onClick={() => onChange((index - 1 + images.length) % images.length)}
            className={`${arrowStyle} left-3`}
          >
            <IconChevronLeft size={28} />
          </button>
          <button
            type="button"
            title="Next picture"
            onClick={() => onChange((index + 1) % images.length)}
            className={`${arrowStyle} right-3`}
          >
            <IconChevronRight size={28} />
          </button>
          <div className="absolute top-5 left-1/2 flex -translate-x-1/2 bg-black/50 rounded-md px-2">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                title={`Picture ${i + 1}`}
                onClick={() => onChange(i)}
                className="group px-1 py-2.5 cursor-pointer"
              >
                <span className={`block h-1.5 w-8 rounded-sm transition duration-200 ${i === index ? "bg-cyan-500" : "bg-white/60 group-hover:bg-white"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}