import { IconBrandApple, IconBrandFacebook, IconBrandGoogle } from "@tabler/icons-react";

const socials = [
  { color: "text-red-600", icon: IconBrandGoogle },
  { color: "text-blue-600", icon: IconBrandFacebook },
  { color: "text-gray-900", icon: IconBrandApple }
];

export default function SocialButtons() {
  return (
    <>
      <div className="my-5 flex items-center gap-4 text-sm">
        <span className="h-px flex-1 bg-gray-500" />
        or
        <span className="h-px flex-1 bg-gray-500" />
      </div>
      <div className="flex gap-2">
        {socials.map(({ color, icon: Icon }) => (
          <button
            key={color}
            type="button"
            className={`flex min-h-11 flex-1 items-center justify-center bg-white ${color} rounded-md cursor-pointer transition-colors duration-200 hover:bg-gray-300 light:ring-1 light:ring-inset light:ring-zinc-600`}
          >
            <Icon size={24} />
          </button>
        ))}
      </div>
    </>
  )
}