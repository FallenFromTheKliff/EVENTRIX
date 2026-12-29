import usePoster from "../../hooks/usePoster";

import Placeholder from "../../assets/images/EVENTRIX-Placeholder.webp";

export default function Poster({ id, src, alt, className = "" }) {
  const ref = usePoster(id);

  return (
    <div className={`flex items-center justify-center overflow-hidden @container-size ${className}`}>
      <img
        ref={ref}
        src={src || Placeholder}
        alt={alt}
        decoding="sync"
        className="aspect-5/4 w-[max(100cqw,125cqh)] max-w-none shrink-0 object-cover"
      />
    </div>
  )
}