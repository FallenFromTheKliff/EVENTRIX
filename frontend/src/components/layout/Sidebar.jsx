import { Link, NavLink } from "react-router";
import { IconLogin2, IconUserPlus } from "@tabler/icons-react";

import { sectionsss, rolesss } from "../../data/navbox";

import Logo from "../ui/Logo";

const colors = { public: "bg-slate-900", USER: "bg-zinc-900", ADMIN: "bg-slate-900" };
const linkStyle = "flex items-center gap-4 text-lg rounded-md px-4 py-4 transition-colors duration-200 hover:bg-cyan-700 hover:text-white";
const headingStyle = "flex items-center gap-3 text-sm text-gray-400 px-2 pb-2";

export default function Sidebar({ role = "public", mobile = false, isOpen, onClose, activeSection, onSectionClick }) {
  const items = rolesss[role]?.map(({ category, links }) => (
    <div key={category} className="flex flex-col gap-2 px-3 pt-6">
      <div className={headingStyle}>
        {category}
        <div className="h-px flex-1 bg-zinc-700" />
      </div>
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `${linkStyle} ${isActive ? "bg-cyan-500" : ""}`}>
          <Icon size={24} />
          {label}
        </NavLink>
      ))}
    </div>
  ));

  if (!mobile) return (
    <nav className={`hidden lg:block ${colors[role]} w-65 shrink-0 light:border-r light:border-zinc-700`}>
      <div className="sticky top-20">{items}</div>
    </nav>
  );

  return (
    <>
      {isOpen && <button onClick={onClose} className="fixed inset-0 z-101 bg-black/80 backdrop-blur-lg lg:hidden light:bg-black/50" />}
      <aside className={`fixed inset-y-0 left-0 z-101 w-72 ${colors[role]} text-ink overflow-y-auto pb-6 transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Logo neon={role === "USER"} className="w-full px-4 pt-6 pb-4" />
        {role === "public" ? (
          <>
            <div className="flex flex-col gap-2 px-3 pt-6">
              <div className={headingStyle}>
                Main
                <div className="h-px flex-1 bg-zinc-700" />
              </div>
              {sectionsss.map(({ id, label, icon: Icon }) => (
                <a key={id} href={`#${id}`} onClick={() => onSectionClick(id)} className={`${linkStyle} ${activeSection === id ? "bg-cyan-500" : ""}`}>
                  <Icon size={24} />
                  {label}
                </a>
              ))}
            </div>
            <div className="flex flex-col gap-2 px-3 pt-6">
              <div className={headingStyle}>
                Account
                <div className="h-px flex-1 bg-zinc-700" />
              </div>
              <Link to="/auth" state={{ mode: "login" }} className={linkStyle}>
                <IconLogin2 size={24} />
                Login
              </Link>
              <Link to="/auth" state={{ mode: "register" }} className={linkStyle}>
                <IconUserPlus size={24} />
                Register
              </Link>
            </div>
          </>
        ) : items}
      </aside>
    </>
  )
}