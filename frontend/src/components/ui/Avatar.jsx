export default function Avatar({ name, image, className = "size-12" }) {
  return image ? (
    <img src={image} alt={name} className={`shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span className={`flex shrink-0 items-center justify-center bg-cyan-500 text-white text-lg font-bold rounded-full ${className}`}>{name[0]}</span>
  )
}