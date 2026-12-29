import { useAnimations } from "../../store/useAnimations";

const bars = ["h-1/2", "h-full [animation-delay:-200ms]", "h-2/3 [animation-delay:-500ms]", "h-4/5 [animation-delay:-350ms]"];

export default function Equalizer({ className = "h-5" }) {
  const on = useAnimations((state) => state.transitions);

  return (
    <span className={`flex items-end gap-1 ${className}`}>
      {bars.map((bar) => <span key={bar} className={`w-1 origin-bottom bg-current rounded-sm ${bar} ${on ? "animate-equalize" : ""}`} />)}
    </span>
  )
}