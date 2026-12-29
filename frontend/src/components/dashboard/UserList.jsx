import { useNavigate } from "react-router";

import { useDashboard } from "../../store/useDashboard";

import { toDate } from "../../utils/dates";
import { emptyStyle, messageStyle } from "../../utils/styles";

import usePagination from "../../hooks/usePagination";

import Avatar from "../ui/Avatar";
import Pagination from "../ui/Pagination";
import Reveal from "../ui/Reveal";

const columns = ["USER", "Location", "Member Since", "Contact No.", "Bookings"];
const cellStyle = "border-t border-zinc-700 px-4 py-4 xl:px-6";

export default function UserList() {
  const navigate = useNavigate();
  const { users, usersLoading, usersError } = useDashboard();
  const { page, pages, setPage, items } = usePagination(users);

  if (usersError) return <p className={messageStyle}>{usersError}</p>;
  if (usersLoading) return <p className={messageStyle}>Loading USERS...</p>;
  if (!users.length) return <p className={emptyStyle}>No one has registered yet...</p>;

  return (
    <>
      <Reveal className="mt-8 hidden bg-zinc-900 rounded-xl p-2 md:block">
        <table className="w-full">
          <thead>
            <tr>
              {columns.map((label) => (
                <th key={label} className={`px-4 py-4 text-gray-300 xl:px-6 ${label === "Bookings" ? "text-right" : "text-left"}`}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map(({ userId, name, email, profileImageUrl, city, createdAt, phoneNumber, totalBookings }) => (
              <tr key={userId} onClick={() => navigate(`/profile/${userId}`)} className="cursor-pointer transition-colors duration-200 hover:bg-cyan-500/20">
                <td className={cellStyle}>
                  <div className="flex items-center gap-4">
                    <Avatar name={name} image={profileImageUrl} className="size-10" />
                    <div className="min-w-0">
                      <p className="font-bold">{name}</p>
                      <p className="text-sm text-gray-400 wrap-anywhere">{email}</p>
                    </div>
                  </div>
                </td>
                <td className={cellStyle}>{city || "—"}</td>
                <td className={cellStyle}>{toDate(createdAt, "long")}</td>
                <td className={cellStyle}>{phoneNumber || "—"}</td>
                <td className={`${cellStyle} text-right font-bold`}>{totalBookings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
      <div className="mt-8 flex flex-col gap-4 md:hidden">
        {items.map(({ userId, name, email, profileImageUrl, city, createdAt, phoneNumber, totalBookings }) => (
          <Reveal key={userId}>
            <button
              type="button"
              onClick={() => navigate(`/profile/${userId}`)}
              className="w-full bg-zinc-900 text-left rounded-xl p-5 cursor-pointer transition duration-200 hover:brightness-75"
            >
              <span className="flex items-center gap-4">
                <Avatar name={name} image={profileImageUrl} className="size-10" />
                <span className="min-w-0">
                  <span className="block text-lg font-bold">{name}</span>
                  <span className="block text-sm text-gray-300 wrap-anywhere">{email}</span>
                  <span className="block text-sm text-gray-300">{city && `${city}, `}since {toDate(createdAt, "long")}</span>
                </span>
              </span>
              <span className="mt-4 grid grid-cols-2 gap-4 border-t border-zinc-700 pt-4">
                <span>
                  <span className="block text-sm text-gray-400">Bookings</span>
                  <span className="text-xl font-bold">{totalBookings}</span>
                </span>
                <span>
                  <span className="block text-sm text-gray-400">Contact No.</span>
                  <span className="font-bold">{phoneNumber || "—"}</span>
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage} className="pt-8" />
    </>
  )
}