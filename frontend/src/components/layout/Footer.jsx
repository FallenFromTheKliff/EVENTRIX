import { IconBrandFacebook, IconBrandInstagram, IconBrandX, IconMail, IconMapPin, IconPhone } from "@tabler/icons-react";

import Logo from "../ui/Logo";

const colors = { public: "bg-slate-900 light:bg-slate-100", USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };

export default function Footer({ role = "public" }) {
  return (
    <footer className={`${colors[role]} text-gray-300 px-6 pt-12 pb-8 lg:px-16 light:border-t light:border-zinc-700`}>
      <div className="grid gap-12 lg:grid-cols-3">
        <div>
          <Logo className="h-10" />
          <p className="mt-5 text-sm">
            Eventrix offers a simplified ticketing experience for live events & entertainment lovers locally and internationally.
          </p>
        </div>
        <div className="flex flex-col lg:items-center">
          <h2 className="text-xl font-semibold text-ink">
            Follow Us
          </h2>
          <div className="mt-5 flex items-center gap-4">
            {[IconBrandFacebook, IconBrandInstagram, IconBrandX].map((Icon, i) => (
              <button key={i} type="button" className="cursor-pointer transition duration-200 hover:brightness-50">
                <Icon size={48} stroke={1.8} />
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Contact Us
          </h2>
          <div className="mt-5 space-y-4 sm:text-lg">
            <p className="flex items-center gap-3">
              <IconMail size={22} stroke={1.8} className="shrink-0" />
              info@eventrix.com
            </p>
            <p className="flex items-center gap-3">
              <IconPhone size={22} stroke={1.8} className="shrink-0" />
              +63 912 354 6789
            </p>
            <p className="flex items-center gap-3">
              <IconMapPin size={22} stroke={1.8} className="shrink-0" />
              EVENTRIX Tower, Makati City, Philippines
            </p>
          </div>
        </div>
      </div>
      <p className="mt-10 border-t border-zinc-700 pt-4 text-center text-sm">
        © 2026 EVENTRIX. All rights reserved.
      </p>
    </footer>
  )
}