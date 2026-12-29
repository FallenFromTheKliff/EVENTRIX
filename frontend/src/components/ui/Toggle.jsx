export default function Toggle({ on, label, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      title={label}
      aria-checked={on}
      onClick={onToggle}
      className={`relative h-8 w-14 shrink-0 rounded-md transition duration-300 enabled:cursor-pointer enabled:hover:brightness-50 ${on ? "bg-cyan-500 text-white" : "bg-zinc-600"}`}
    >
      <span className={`absolute top-1 left-1 size-6 bg-white rounded-sm transition duration-300 ease-bounce ${on ? "translate-x-6" : ""}`} />
    </button>
  )
}