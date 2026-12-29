import { Link, useLocation } from "react-router";
import * as m from "motion/react-m";

import { swap } from "../animations/transitions";

import useAnimated from "../hooks/useAnimated";

import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";
import Logo from "../components/ui/Logo";
import Reveal from "../components/ui/Reveal";

export default function Auth() {
  const isLogin = useLocation().state?.mode !== "register";
  const animated = useAnimated("transitions");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-landing bg-cover bg-center px-6 py-10">
      <title>{isLogin ? "Log in to EVENTRIX" : "Join us at EVENTRIX"}</title>
      <Reveal className="flex w-full max-w-135 flex-col items-center gap-5">
        <Link to="/" className="transition duration-200 hover:brightness-50">
          <Logo white className="w-72 sm:w-84 lg:w-96" />
        </Link>
        <div className="relative w-full bg-slate-900 text-ink overflow-hidden rounded-xl p-6 shadow-2xl shadow-black sm:p-10">
          <div className={`absolute -top-235 left-11/10 size-255 -translate-x-1/2 rounded-full transition-colors duration-300 ${isLogin ? "bg-cyan-500 text-white" : "bg-yellow-500 text-white"}`} />
          <m.div key={isLogin} {...animated(swap(isLogin ? -1 : 1))} className="relative">
            {isLogin ? <LoginForm /> : <RegisterForm />}
          </m.div>
        </div>
      </Reveal>
    </main>
  )
}