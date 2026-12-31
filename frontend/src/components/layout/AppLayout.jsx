import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";
import * as m from "motion/react-m";

import { useAuth } from "../../store/useAuth";

import { page } from "../../animations/entrances";

import useAnimated from "../../hooks/useAnimated";
import useSession from "../../hooks/useSession";

import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

const colors = { USER: "bg-zinc-700 bg-stage", ADMIN: "bg-zinc-800 bg-staff light:[--color-zinc-800:#eef1f5]" };

export default function AppLayout() {
  const role = useAuth(({ user }) => user?.role);
  const { pathname } = useLocation();
  const animated = useAnimated("entrances");
  useSession(role);

  if (!role) return (
    <div key="public" className="text-ink overflow-x-clip">
      <Header />
      <main className="min-h-screen bg-zinc-700 bg-stage pt-20">
        <Suspense>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );

  return (
    <div className="flex flex-col text-ink overflow-x-clip">
      <Header role={role} />
      <div className="flex pt-20">
        <Sidebar role={role} />
        <main className={`min-w-0 flex-1 ${colors[role]} light:bg-slate-100`}>
          <Suspense fallback={<div className="min-h-screen" />}>
            <m.div key={pathname} {...animated(pathname.includes("event") ? {} : page)} className="flex flex-col mx-auto min-h-screen w-19/20 py-8">
              <Outlet />
            </m.div>
          </Suspense>
          <Footer role={role} />
        </main>
      </div>
    </div>
  )
}