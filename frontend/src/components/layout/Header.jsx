import { useState } from "react";
import { Link, useLocation } from "react-router";
import * as m from "motion/react-m";
import { IconBellFilled, IconChevronDown, IconChevronUp, IconHeartFilled, IconLogout, IconMenu2, IconShoppingCartFilled, IconTicket } from "@tabler/icons-react";

import { useAuth } from "../../store/useAuth";
import { useEvents } from "../../store/useEvents";
import { useCart } from "../../store/useCart";
import { useNotifications } from "../../store/useNotifications";

import { menu } from "../../animations/popups";
import { beat } from "../../animations/presses";
import { highlight } from "../../animations/transitions";
import { sectionsss, menusss } from "../../data/navbox";

import useActiveSection from "../../hooks/useActiveSection";
import useAnimated from "../../hooks/useAnimated";
import useDesktop from "../../hooks/useDesktop";
import useLoadingText from "../../hooks/useLoadingText";

import ConfirmModal from "../ui/ConfirmModal";
import Logo from "../ui/Logo";
import Popups from "../ui/Popups";
import Notifications from "./Notifications";
import Sidebar from "./Sidebar";

import Placeholder from "../../assets/images/EVENTRIX-Placeholder.webp";

const colors = { public: "bg-slate-950 text-ink", USER: "bg-zinc-800 text-ink", ADMIN: "bg-cyan-500 text-white" };
const rings = { USER: "ring-zinc-800", ADMIN: "ring-cyan-500" };

export default function Header({ role = "public" }) {
  const photo = useAuth(({ profile }) => profile?.profileImageUrl);
  const logout = useAuth((state) => state.logout);
  const favoritesOnly = useEvents((state) => state.favoritesOnly);
  const toggleFavoritesOnly = useEvents((state) => state.toggleFavoritesOnly);
  const cartCount = useCart(({ cartItems }) => cartItems.length);
  const unseen = useNotifications(({ notifications }) => notifications.some(({ seen }) => !seen));
  const { loading, runner, texter } = useLoadingText();
  const { pathname } = useLocation();
  const popped = useAnimated("popups");
  const moved = useAnimated("transitions");
  const pressed = useAnimated("presses");

  const [sideStep, setSideStep] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [section, trackSection] = useActiveSection(role === "public" && pathname === "/");
  const activeSection = pathname === "/" ? section : "events";
  useDesktop(() => setSideStep(false));

  const handleSection = (e, id) => {
    const target = document.getElementById(id);
    setSideStep(false);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView();
    trackSection(id);
  };
  const from = pathname === "/" ? undefined : pathname;
  const handleLogout = () => runner(logout).finally(() => setConfirming(false));

  return (
    <>
      <m.nav layoutRoot layoutScroll className={`fixed inset-x-0 top-0 z-100 ${colors[role]} ${role === "ADMIN" ? "" : "light:border-b light:border-zinc-700"}`}>
        <div className={`flex justify-between items-center h-20 ${role === "public" ? "px-6 lg:px-16" : ""}`}>
          {role === "public" ? (
            <>
              <Logo className="absolute left-1/2 h-8 -translate-x-1/2 sm:h-10 lg:static lg:translate-x-0" />
              <div className="hidden lg:flex items-center gap-8">
                {sectionsss.map(({ id, to, label }) => (
                  <Link
                    key={id}
                    to={to}
                    onClick={(e) => handleSection(e, id)}
                    className="relative text-xl transition-colors duration-200 hover:text-cyan-400"
                  >
                    {label}
                    {activeSection === id && <m.span {...moved(highlight("section", id))} className="absolute inset-x-0 -bottom-1 h-0.5 bg-current" />}
                  </Link>
                ))}
                <span className="text-xl text-gray-500">|</span>
                <Link to="/auth" state={{ mode: "login", from }} className="bg-cyan-500 text-xl text-white rounded-lg px-12 py-2 transition duration-200 hover:brightness-50">
                  LOGIN
                </Link>
              </div>
              <button className="lg:hidden cursor-pointer" onClick={() => setSideStep(true)}>
                <IconMenu2 size={32} />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-4 pl-6 lg:pl-4">
                <button className="lg:hidden cursor-pointer" onClick={() => setSideStep(true)}>
                  <IconMenu2 size={32} />
                </button>
                <Logo neon={role === "USER"} white={role === "ADMIN"} className="h-8 max-lg:hidden" />
              </div>
              <div className="flex items-center gap-6 pr-6 lg:pr-10">
                {role === "USER" && (
                  <>
                    {pathname === "/events" && (
                      <button onClick={toggleFavoritesOnly} className={`cursor-pointer transition duration-200 hover:brightness-50 ${favoritesOnly ? "text-red-500" : ""}`}>
                        <m.span {...pressed(beat(favoritesOnly))} className="block"><IconHeartFilled size={32} /></m.span>
                      </button>
                    )}
                    <Link to="/cart" className={`relative transition duration-200 hover:brightness-50 ${pathname === "/cart" ? "text-cyan-500" : ""}`}>
                      <IconShoppingCartFilled size={32} />
                      <IconTicket id="landing-ticket" size={32} className="invisible absolute inset-0 text-cyan-400" />
                      {cartCount > 0 && (
                        <m.span key={cartCount} {...pressed(beat(true))} className={`absolute -top-2 -right-3 flex items-center justify-center ${pathname === "/cart" ? "bg-red-500 text-white" : "bg-cyan-500 text-white"} text-xs font-bold text-white h-5 min-w-5 rounded-full px-1 ring-2 ring-zinc-800`}>
                          {cartCount}
                        </m.span>
                      )}
                    </Link>
                  </>
                )}
                {bellOpen && <button onClick={() => setBellOpen(false)} className="fixed inset-0 z-10 cursor-default" />}
                <button
                  type="button"
                  title="Notifications"
                  onClick={() => setBellOpen(!bellOpen)}
                  className="relative z-20 cursor-pointer transition duration-200 hover:brightness-50"
                >
                  <IconBellFilled size={32} />
                  {unseen && <span className={`absolute top-0 right-0 size-3 bg-red-500 rounded-full ring-2 ${rings[role]}`} />}
                </button>
                {menuOpen && <button onClick={() => setMenuOpen(false)} className="fixed inset-0 z-10 cursor-default" />}
                <div className="relative z-20">
                  <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 cursor-pointer transition duration-200 hover:brightness-50">
                    <img src={photo || Placeholder} alt="Gojo" className="size-14 rounded-full object-cover" />
                    {menuOpen ? <IconChevronUp size={24} /> : <IconChevronDown size={24} />}
                  </button>
                  <Popups>
                    {menuOpen && (
                      <m.div {...popped(menu)} className="absolute right-0 top-full origin-top-right bg-zinc-900 text-ink mt-3 w-48 overflow-hidden rounded-md border border-zinc-700 shadow-lg shadow-black/50">
                        {menusss.map(({ to, label, icon: Icon }) => (
                          <Link
                            key={to}
                            to={to}
                            onClick={() => setMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 transition-colors duration-200 hover:bg-cyan-600 hover:text-white ${pathname === to ? "bg-cyan-500 text-white" : ""}`}
                          >
                            <Icon size={20} />
                            {label}
                          </Link>
                        ))}
                        <div className="h-px w-full bg-zinc-700" />
                        <button
                          onClick={() => {
                            setMenuOpen(false);
                            setConfirming(true);
                          }}
                          className="flex w-full items-center gap-3 px-4 py-3 cursor-pointer transition-colors duration-200 hover:bg-red-600 hover:text-white"
                        >
                          <IconLogout size={20} />
                          Logout
                        </button>
                      </m.div>
                    )}
                  </Popups>
                </div>
              </div>
            </>
          )}
        </div>
        <Popups>
          {bellOpen && <Notifications onClose={() => setBellOpen(false)} />}
        </Popups>
        <Sidebar
          mobile
          role={role}
          isOpen={sideStep}
          onClose={() => setSideStep(false)}
          from={from}
          activeSection={activeSection}
          onSectionClick={handleSection}
        />
      </m.nav>
      <Popups>
        {confirming && (
          <ConfirmModal
            message="Log out?"
            description="You will need to sign in again to access your account."
            confirmText={texter("LOGOUT", "LOGGING OUT")}
            loading={loading}
            onConfirm={handleLogout}
            onClose={() => setConfirming(false)}
          />
        )}
      </Popups>
    </>
  )
}