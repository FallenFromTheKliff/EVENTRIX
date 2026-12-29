const borders = [
  "",
  "border-t-2 sm:border-t-0 sm:border-l-2",
  "border-t-2 xl:border-t-0 xl:border-l-2",
  "border-t-2 sm:border-l-2 xl:border-t-0"
];

export default function ContactStrip({ contacts, className = "" }) {
  return (
    <div className={`grid text-ink overflow-hidden rounded-xl sm:grid-cols-2 xl:grid-cols-4 ${className}`}>
      {contacts.map(({ label, value, icon: Icon }, i) => (
        <div key={label} className={`flex gap-4 border-dashed border-zinc-600 p-5 sm:flex-col sm:gap-3 sm:p-6 ${borders[i]}`}>
          <Icon size={36} className="shrink-0 text-cyan-400" />
          <div className="min-w-0">
            <h3 className="font-bold sm:text-lg">{label}</h3>
            <p className="mt-1 text-gray-300">{value}</p>
          </div>
        </div>
      ))}
    </div>
  )
}