import { Link, NavLink } from "react-router";
import * as m from "motion/react-m";
import { IconLogin2, IconUserPlus } from "@tabler/icons-react";

import { backdrop, drawer } from "../../animations/popups";
import { highlight } from "../../animations/transitions";
import { sectionsss, rolesss } from "../../data/navbox";

import useAnimated from "../../hooks/useAnimated";

import Logo from "../ui/Logo";
import Popups from "../ui/Popups";

const colors = { public: "bg-slate-900", USER: "bg-zinc-900", ADMIN: "bg-slate-900" };
const linkStyle = "relative isolate flex items-center gap-4 text-lg rounded-md px-4 py-4 transition-colors duration-200 hover:bg-cyan-700 hover:text-white";
const activeStyle = "absolute inset-0 -z-10 bg-cyan-500 rounded-md";
const headingStyle = "flex items-center gap-3 text-sm text-gray-400 px-2 pb-2";

export default function Sidebar({ role = "public", mobile = false, isOpen, onClose, from, activeSection, onSectionClick }) {
  const popped = useAnimated("popups");
  const moved = useAnimated("transitions");
  const items = rolesss[role]?.map(({ category, links }) => (
    <div key={category} className="flex flex-col gap-2 px-3 pt-6">
      <div className={headingStyle}>
        {category}
        <div className="h-px flex-1 bg-zinc-700" />
      </div>
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `${linkStyle} ${isActive ? "text-white" : ""}`}>
          {({ isActive }) => (
            <>
              {isActive && <m.span {...moved(highlight(mobile ? "drawer" : "sidebar", to))} className={activeStyle} />}
              <Icon size={24} />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </div>
  ));

  if (!mobile) return (
    <nav className={`hidden lg:block ${colors[role]} w-65 shrink-0 light:border-r light:border-zinc-700`}>
      <m.div layoutRoot layoutScroll className="fixed top-20 w-65">{items}</m.div>
    </nav>
  );

  return (
    <Popups>
      {isOpen && <m.button {...popped(backdrop)} onClick={onClose} className="fixed inset-0 z-101 bg-black/80 lg:hidden light:bg-black/50" />}
      {isOpen && (
        <m.aside {...popped(drawer)} className={`fixed inset-y-0 left-0 z-101 w-72 ${colors[role]} text-ink overflow-y-auto pb-6`}>
          <Logo neon={role === "USER"} className="w-full px-4 pt-6 pb-4" />
          {role === "public" ? (
            <>
              <div className="flex flex-col gap-2 px-3 pt-6">
                <div className={headingStyle}>
                  Main
                  <div className="h-px flex-1 bg-zinc-700" />
                </div>
                {sectionsss.map(({ id, to, label, icon: Icon }) => (
                  <Link key={id} to={to} onClick={(e) => onSectionClick(e, id)} className={`${linkStyle} ${activeSection === id ? "text-white" : ""}`}>
                    {activeSection === id && <span className={activeStyle} />}
                    <Icon size={24} />
                    {label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-2 px-3 pt-6">
                <div className={headingStyle}>
                  Account
                  <div className="h-px flex-1 bg-zinc-700" />
                </div>
                <Link to="/auth" state={{ mode: "login", from }} className={linkStyle}>
                  <IconLogin2 size={24} />
                  Login
                </Link>
                <Link to="/auth" state={{ mode: "register", from }} className={linkStyle}>
                  <IconUserPlus size={24} />
                  Register
                </Link>
              </div>
            </>
          ) : items}
        </m.aside>
      )}
    </Popups>
  )
}