import { IconArrowUp } from "@tabler/icons-react";

export default function SortButton({ label, sortLabel, sorted, onSort, className = "" }) {
  if (!sortLabel) return <p className={`font-semibold ${className}`}>{label}</p>;

  return (
    <button
      type="button"
      title={`Sort by ${label}`}
      onClick={onSort}
      className={`flex items-center gap-1 rounded-md font-semibold cursor-pointer transition duration-200 hover:text-cyan-400 ${sorted ? "text-cyan-400" : ""} ${className}`}
    >
      {label}
      <IconArrowUp size={18} className={`shrink-0 transition duration-300 ${sorted ? "" : "opacity-30"} ${sorted === "desc" ? "rotate-180" : ""}`} />
    </button>
  )
}