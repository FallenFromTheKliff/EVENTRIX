import { useAuth } from "../../store/useAuth";

import Counter from "./Counter";
import Reveal from "./Reveal";

const colors = { USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };

export default function StatCard({ icon: Icon, label, value, format, order }) {
  const role = useAuth(({ user }) => user?.role);

  return (
    <Reveal order={order} className={`flex h-full flex-wrap items-center gap-x-4 gap-y-3 ${colors[role]} rounded-xl outlined p-5 xl:p-6`}>
      <Icon size={48} className="shrink-0 text-cyan-400" />
      <div className="min-w-0 flex-1 basis-32">
        <p className="text-2xl font-bold">{typeof value === "number" ? <Counter value={value} format={format} /> : value}</p>
        <p className="text-sm text-gray-300">{label}</p>
      </div>
    </Reveal>
  )
}