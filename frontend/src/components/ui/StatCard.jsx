import { useAuth } from "../../store/useAuth";

const colors = { USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };

export default function StatCard({ icon: Icon, label, value }) {
  const role = useAuth(({ user }) => user?.role);

  return (
    <div className={`flex h-full flex-wrap items-center gap-x-4 gap-y-3 ${colors[role]} rounded-xl p-5 xl:p-6`}>
      <Icon size={48} className="shrink-0 text-cyan-400" />
      <div className="min-w-0 flex-1 basis-32">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-gray-300">{label}</p>
      </div>
    </div>
  )
}