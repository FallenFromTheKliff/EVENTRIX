import * as m from "motion/react-m";
import { IconPhoto, IconPlus, IconTrash } from "@tabler/icons-react";

import { pop } from "../../animations/presses";
import { imageTypes, pickImages } from "../../utils/images";

import useAnimated from "../../hooks/useAnimated";

const tileStyle = "flex aspect-square w-full items-center justify-center rounded-md";

export default function PictureGrid({ pictures, slide, limit, onSlide, onPick, onRemove, onError }) {
  const animated = useAnimated("presses");

  return (
    <div>
      <p className="flex justify-between text-sm">Event Pictures:<span className="text-gray-400">{pictures.length} / {limit}</span></p>
      <div className="mt-1 grid grid-cols-4 gap-3">
        {pictures.map(({ imageUrl }, i) => (
          <m.div key={i} {...animated(pop())} className="relative">
            <button
              type="button"
              title={`Show picture ${i + 1}`}
              onClick={() => onSlide(i)}
              className={`${tileStyle} overflow-hidden cursor-pointer transition duration-200 hover:brightness-75 ${i === slide ? "ring-4 ring-cyan-500" : ""}`}
            >
              <img src={imageUrl} alt={`Event picture ${i + 1}`} className="size-full object-cover" />
            </button>
            <button
              type="button"
              title={`Remove picture ${i + 1}`}
              onClick={() => onRemove(i)}
              className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center bg-red-500 text-white rounded-md transition duration-200 enabled:cursor-pointer enabled:hover:brightness-50 disabled:hidden"
            >
              <IconTrash size={18} />
            </button>
          </m.div>
        ))}
        {pictures.length < limit && (
          <label className={`${tileStyle} flex-col gap-1 bg-gray-300 text-sm font-bold text-black transition duration-200 has-enabled:cursor-pointer has-enabled:hover:brightness-50 has-disabled:cursor-not-allowed`}>
            <IconPlus size={28} />
            ADD
            <input
              type="file"
              multiple
              accept={imageTypes.join()}
              onChange={(e) => pickImages(e, { limit: limit - pictures.length, width: 800, height: 800, onPick, onError })}
              className="hidden"
            />
          </label>
        )}
        {Array.from({ length: Math.max(0, limit - pictures.length - 1) }, (_, i) => (
          <div key={i} className={`${tileStyle} text-gray-400 border-2 border-dashed border-zinc-600`}>
            <IconPhoto size={28} />
          </div>
        ))}
      </div>
      <p className="text-sm text-gray-400 mt-1.5">Up to {limit} pictures, each cropped to 800 × 800 px.</p>
    </div>
  )
}