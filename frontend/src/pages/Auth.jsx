import { Link, useLocation } from "react-router";

import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";
import Logo from "../components/ui/Logo";

export default function Auth() {
  const isLogin = useLocation().state?.mode !== "register";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-landing bg-cover bg-center px-6 py-10">
      <title>{isLogin ? "Log in to EVENTRIX" : "Join us at EVENTRIX"}</title>
      <div className="flex w-full max-w-135 flex-col items-center gap-5 transition-opacity duration-500 starting:opacity-0">
        <Link to="/" className="transition duration-200 hover:brightness-50">
          <Logo white className="w-72 sm:w-84 lg:w-96" />
        </Link>
        <div className="relative w-full bg-slate-900 text-ink overflow-hidden rounded-xl p-6 shadow-2xl shadow-black sm:p-10">
          <div className={`absolute -top-235 left-11/10 size-255 -translate-x-1/2 rounded-full ${isLogin ? "bg-cyan-500" : "bg-yellow-500"}`} />
          <div className="relative">
            {isLogin ? <LoginForm /> : <RegisterForm />}
          </div>
        </div>
      </div>
    </main>
  )
}