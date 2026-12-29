import { useState, useEffect } from "react";
import { useLocation } from "react-router";
import { IconChartBar, IconUsers } from "@tabler/icons-react";

import { useDashboard } from "../../store/useDashboard";

import { titleStyle } from "../../utils/styles";

import Overview from "../../components/dashboard/Overview";
import UserList from "../../components/dashboard/UserList";
import Reveal from "../../components/ui/Reveal";

const tabs = [
  { label: "OVERVIEW", icon: IconChartBar },
  { label: "USERS", icon: IconUsers }
];

export default function Dashboard() {
  const { state } = useLocation();
  const refreshUsers = useDashboard((store) => store.refreshUsers);
  const [tab, setTab] = useState(state?.tab ?? "OVERVIEW");

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  return (
    <div className="flex flex-1 flex-col">
      <title>Dashboard | EVENTRIX</title>
      <div className="flex flex-wrap items-end justify-between gap-x-4">
        <h2 className={`relative ${titleStyle}`}>
          <Reveal variant="type">Dashboard</Reveal>
        </h2>
        <div className="flex gap-3 max-md:order-2 max-md:mt-3 max-md:w-full md:mb-3">
          {tabs.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => setTab(label)}
              className={`flex min-h-11 items-center justify-center gap-2 ${tab === label ? "bg-cyan-500" : "bg-zinc-900"} font-bold rounded-md px-5 py-2 cursor-pointer transition duration-200 hover:brightness-50 max-md:flex-1`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
        <div className="order-1 h-1 w-full bg-zinc-900" />
      </div>
      {tab === "OVERVIEW" ? <Overview /> : <UserList />}
    </div>
  )
}