import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";

import { useAuth } from "../../store/useAuth";

import useSession from "../../hooks/useSession";

import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

const colors = { USER: "bg-zinc-700", ADMIN: "bg-zinc-800" };

export default function AppLayout() {
  const role = useAuth(({ user }) => user.role);
  const { pathname } = useLocation();
  useSession(role);

  return (
    <div className={`flex flex-col ${colors[role]} text-white overflow-x-clip`}>
      <Header role={role} />
      <div className="flex pt-20">
        <Sidebar role={role} />
        <main className="flex-1">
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