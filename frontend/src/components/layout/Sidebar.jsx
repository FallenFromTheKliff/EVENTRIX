import { Link, NavLink } from "react-router";
import * as m from "motion/react-m";
import { IconLogin2, IconUserPlus } from "@tabler/icons-react";

import { backdrop, drawer } from "../../animations/popups";
import { highlight } from "../../animations/transitions";
import { sectionsss, rolesss } from "../../data/navbox";
import { navLink, navActive, navHeading } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

import Logo from "../ui/Logo";
import Popups from "../ui/Popups";

const colors = { public: "bg-slate-900", USER: "bg-zinc-900", ADMIN: "bg-slate-900" };

export default function Sidebar({ role = "public", mobile = false, isOpen, onClose, from, activeSection, onSectionClick }) {
  const popped = useAnimated("popups");
  const moved = useAnimated("transitions");
  const items = rolesss[role]?.map(({ category, links }) => (
    <div key={category} className="flex flex-col gap-2 px-3 pt-6">
      <div className={navHeading}>
        {category}
        <div className="h-px flex-1 bg-zinc-700" />
      </div>
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `${navLink} ${isActive ? "text-white" : ""}`}>
          {({ isActive }) => (
            <>
              {isActive && <m.span {...moved(highlight(mobile ? "drawer" : "sidebar", to))} className={navActive} />}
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
                <div className={navHeading}>
                  Main
                  <div className="h-px flex-1 bg-zinc-700" />
                </div>
                {sectionsss.map(({ id, to, label, icon: Icon }) => (
                  <Link key={id} to={to} onClick={(e) => onSectionClick(e, id)} className={`${navLink} ${activeSection === id ? "text-white" : ""}`}>
                    {activeSection === id && <span className={navActive} />}
                    <Icon size={24} />
                    {label}
                  </Link>
                ))}
              </div>
              <div className="flex flex-col gap-2 px-3 pt-6">
                <div className={navHeading}>
                  Account
                  <div className="h-px flex-1 bg-zinc-700" />
                </div>
                <Link to="/auth" state={{ mode: "login", from }} className={navLink}>
                  <IconLogin2 size={24} />
                  Login
                </Link>
                <Link to="/auth" state={{ mode: "register", from }} className={navLink}>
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