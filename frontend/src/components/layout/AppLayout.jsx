import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";

import { useAuth } from "../../store/useAuth";

import useSession from "../../hooks/useSession";

import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

const colors = { USER: "bg-zinc-700 bg-stage", ADMIN: "bg-zinc-800 bg-staff" };

export default function AppLayout() {
  const role = useAuth(({ user }) => user.role);
  const { pathname } = useLocation();
  useSession(role);

  return (
    <div className="flex flex-col text-ink overflow-x-clip">
      <Header role={role} />
      <div className="flex pt-20">
        <Sidebar role={role} />
        <main className={`min-w-0 flex-1 ${colors[role]} light:bg-slate-100`}>
          <div className="flex flex-col mx-auto min-h-screen w-19/20 py-8">
            <Suspense>
              <Outlet key={pathname} />
            </Suspense>
          </div>
          <Footer role={role} />
        </main>
      </div>
    </div>
  )
}