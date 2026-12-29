import { emptyStyle } from "../../utils/styles";

import Equalizer from "./Equalizer";

export default function Loading({ children }) {
  return (
    <div className={`flex flex-col items-center gap-3 ${emptyStyle}`}>
      <Equalizer className="h-8 text-cyan-400" />
      <p>Loading {children}...</p>
    </div>
  )
}