import * as m from "motion/react-m";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

import { picture } from "../../animations/transitions";

import useAnimated from "../../hooks/useAnimated";
import useSide from "../../hooks/useSide";

import Poster from "./Poster";

const arrowStyle = "absolute top-3 flex size-11 items-center justify-center bg-black/50 text-white rounded-md cursor-pointer transition duration-200 hover:brightness-50 sm:top-1/2 sm:-translate-y-1/2";

export default function PictureSlider({ eventId, photo, images, index, alt, onChange, children }) {
  const pictures = photo ? [photo, ...images] : images;
  const side = useSide(index);
  const animated = useAnimated("transitions");

  return (
    <>
      {pictures.map((src, i) => (
        <m.div key={i} {...animated(picture(i === index, side))} className={`absolute inset-0 ${i === index ? "" : "opacity-0"}`}>
          {photo && i === 0 ? <Poster id={eventId} src={src} alt={alt} className="size-full pb-24" /> : <img src={src} alt={alt} className="size-full object-cover" />}
        </m.div>
      ))}
      {children}
      {pictures.length > 1 && (
        <>
          <button
            type="button"
            title="Previous picture"
            onClick={() => onChange((index - 1 + pictures.length) % pictures.length)}
            className={`${arrowStyle} left-3`}
          >
            <IconChevronLeft size={28} />
          </button>
          <button
            type="button"
            title="Next picture"
            onClick={() => onChange((index + 1) % pictures.length)}
            className={`${arrowStyle} right-3`}
          >
            <IconChevronRight size={28} />
          </button>
          <div className="absolute top-5 left-1/2 flex -translate-x-1/2 bg-black/50 rounded-md px-2">
            {pictures.map((_, i) => (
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