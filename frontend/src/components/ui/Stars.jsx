import { IconStar, IconStarFilled } from "@tabler/icons-react";

export default function Stars({ value, size = 20, onPick }) {
  return (
    <span className="flex gap-1 text-amber-400">
      {[1, 2, 3, 4, 5].map((star) => {
        const Icon = star <= value ? IconStarFilled : IconStar;
        return onPick ? (
          <button key={star} type="button" title={`${star} star(s)`} onClick={() => onPick(star)} className="p-1 cursor-pointer transition duration-200 hover:scale-125">
            <Icon size={size} />
          </button>
        ) : <Icon key={star} size={size} />;
      })}
    </span>
  )
}