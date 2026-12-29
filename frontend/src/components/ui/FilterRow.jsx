import DroppingDown from "./DroppingDown";

const wrapStyle = "relative bg-zinc-900 rounded-md light:ring-1 light:ring-inset light:ring-zinc-600";
const iconStyle = "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400";
const filterStyle = "bg-transparent rounded-md py-2 focus:outline-2 focus:outline-cyan-500";

export default function FilterRow({ fields, filters, options = {}, onChange }) {
  return (
    <div className={`mb-3 grid gap-3 md:flex ${fields.length > 1 ? "grid-cols-2" : ""}`}>
      {fields.map(({ name, type, placeholder, all, icon: Icon }) => (
        <div key={name} className={`${wrapStyle} md:flex-1 2xl:flex-none ${fields.length === 3 && name === "category" ? "max-md:col-span-2" : ""}`}>
          {type === "search" ? (
            <>
              <Icon size={20} className={iconStyle} />
              <input
                name={name}
                type="text"
                placeholder={placeholder}
                value={filters[name]}
                onChange={onChange}
                className={`${filterStyle} relative block w-full pl-10 pr-4 sm:w-60 md:w-76`}
              />
            </>
          ) : (
            <DroppingDown
              value={filters[name]}
              options={options[name]}
              all={all}
              icon={<Icon size={20} className="text-gray-400" />}
              className={`${filterStyle} w-full px-3 text-sm sm:text-base 2xl:w-56`}
              onChange={(value) => onChange({ target: { name, value } })}
            />
          )}
        </div>
      ))}
    </div>
  )
}