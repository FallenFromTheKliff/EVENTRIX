import { useId } from "react";
import * as m from "motion/react-m";
import { IconChevronsLeft, IconChevronsRight } from "@tabler/icons-react";

import { highlight } from "../../animations/transitions";

import useAnimated from "../../hooks/useAnimated";

import Reveal from "./Reveal";

const buttonStyle = "flex size-11 items-center justify-center rounded-md text-sm transition duration-200 cursor-pointer hover:brightness-50 sm:size-9 light:ring-1 light:ring-inset light:ring-zinc-600";

export default function Pagination({ page, pages, among, onChange, className = "" }) {
  const id = useId();
  const animated = useAnimated("transitions");

  if (!pages) return null;

  const start = Math.floor((page - 1) / 3) * 3 + 1;

  return (
    <Reveal variant="reappear" among={among} className={`flex items-center justify-center gap-3 ${className}`}>
      {pages > 3 && page > 1 && (
        <button type="button" onClick={() => onChange(page - 1)} className={`${buttonStyle} bg-zinc-900`}>
          <IconChevronsLeft size={18} />
        </button>
      )}
      {Array.from({ length: Math.min(3, pages - start + 1) }, (_, i) => start + i).map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onChange(number)}
          className={`${buttonStyle} relative isolate bg-zinc-900 ${number === page ? "text-white" : ""}`}
        >
          {number === page && <m.span {...animated(highlight(id, page))} className="absolute inset-0 -z-10 bg-cyan-500 rounded-md" />}
          {number}
        </button>
      ))}
      {pages > 3 && page < pages && (
        <button type="button" onClick={() => onChange(page + 1)} className={`${buttonStyle} bg-zinc-900`}>
          <IconChevronsRight size={18} />
        </button>
      )}
    </Reveal>
  )
}