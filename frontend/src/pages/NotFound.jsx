import { Link, useLocation } from "react-router";
import { IconArrowLeft } from "@tabler/icons-react";

import { useAuth } from "../store/useAuth";

import { actionStyle } from "../utils/styles";

import Logo from "../components/ui/Logo";
import Reveal from "../components/ui/Reveal";

const homes = { USER: "/home", ADMIN: "/dashboard" };

export default function NotFound() {
  const role = useAuth(({ user }) => user?.role);
  const { pathname } = useLocation();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-zinc-700 bg-stage text-ink px-6 py-10 light:bg-slate-100">
      <title>Page Not Found | EVENTRIX</title>
      <Logo className="h-10" />
      <Reveal className="w-full max-w-240">
        <div className="flex flex-col overflow-hidden rounded-xl [--cut:calc(100%-280px)] [--low:200px] max-md:notch-y md:flex-row md:notch-x">
          <div className="flex-1 bg-zinc-800 p-6 sm:p-10">
            <p className="text-8xl leading-none font-bold text-cyan-400 sm:text-9xl">404</p>
            <h1 className="mt-6 text-3xl font-bold sm:text-4xl">This page isn't on the lineup</h1>
            <p className="mt-3 text-lg text-gray-300">The address may be mistyped, or the page has moved.</p>
          </div>
          <div className="flex h-(--low) shrink-0 flex-col justify-between bg-zinc-800 border-t-2 border-dashed border-zinc-600 p-6 sm:px-10 md:h-auto md:w-70 md:border-t-0 md:border-l-2 md:p-8">
            <div>
              <p className="text-sm text-gray-400">Admit No One</p>
              <p className="mt-1 line-clamp-3 font-bold wrap-anywhere">{pathname}</p>
            </div>
            <Link to={homes[role] ?? "/"} replace className={`${actionStyle} bg-cyan-500 text-white`}>
              <IconArrowLeft size={20} />
              {role ? "BACK TO HOME" : "BACK TO START"}
            </Link>
          </div>
        </div>
      </Reveal>
    </main>
  )
}