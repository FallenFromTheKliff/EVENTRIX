import { useNavigate } from "react-router";
import * as m from "motion/react-m";
import { IconArrowUpRight, IconSearch } from "@tabler/icons-react";
import { useShallow } from "zustand/react/shallow";

import { pick } from "../../store/pick";
import { useDashboard } from "../../store/useDashboard";

import { enter, shuffle } from "../../animations/entrances";
import { toDate } from "../../utils/dates";
import { emptyStyle, messageStyle } from "../../utils/styles";
import { userTable } from "../../utils/tables";

import useAnimated from "../../hooks/useAnimated";
import useTables from "../../hooks/useTables";

import Loading from "../ui/Loading";
import Avatar from "../ui/Avatar";
import FilterRow from "../ui/FilterRow";
import Pagination from "../ui/Pagination";
import Reveal from "../ui/Reveal";
import SortButton from "../ui/SortButton";
import SortPicker from "../ui/SortPicker";

const search = [{ name: "name", type: "search", placeholder: "Search name, email or city...", icon: IconSearch }];
const headStyle = "px-4 py-4 text-gray-300 xl:px-6";
const cellStyle = "border-t border-zinc-700 px-4 py-4 text-center xl:px-6";
const visitStyle = "inline-flex size-10 shrink-0 items-center justify-center bg-cyan-500 text-white rounded-md cursor-pointer transition duration-200 hover:brightness-50";

export default function UserList() {
  const navigate = useNavigate();
  const { users, usersLoading, usersError } = useDashboard(useShallow(pick("users")));
  const animated = useAnimated("entrances");
  const { filters, handleFilter, sortedBy, handleSort, heads, page, shown, pages, setPage, items } = useTables(users, userTable);
  const among = items.map(({ userId }) => userId).join();

  if (usersError) return <p className={messageStyle}>{usersError}</p>;
  if (usersLoading) return <Loading>USERS</Loading>;
  if (!users.length) return <p className={emptyStyle}>No one has registered yet...</p>;

  return (
    <>
      <div className="mt-4 flex flex-col md:items-end">
        <FilterRow fields={search} filters={filters} onChange={handleFilter} />
        <SortPicker heads={heads} value={sortedBy} onChange={handleSort} />
      </div>
      {!items.length && <p className={emptyStyle}>No USERS match your search...</p>}
      {items.length > 0 && (
        <Reveal className="hidden bg-zinc-900 rounded-xl outlined p-2 md:block">
          <table className="w-full">
            <thead>
              <tr>
                {heads.map(({ id, ...head }, i) => (
                  <th key={id} className={headStyle}>
                    <SortButton {...head} className={i ? "mx-auto" : ""} />
                  </th>
                ))}
                <th className={headStyle}>Profile</th>
              </tr>
            </thead>
            <tbody key={shown}>
              {items.map(({ userId, name, email, profileImageUrl, city, createdAt, phoneNumber, totalBookings }, i) => (
                <m.tr key={userId} {...animated(enter("up", i / 2))} {...animated(shuffle(among))} onClick={() => navigate(`/profile/${userId}`)} className="cursor-pointer transition-colors duration-200 hover:bg-cyan-500/20">
                  <td className={cellStyle}>
                    <div className="flex items-center gap-4 text-left">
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
                  <td className={`${cellStyle} font-bold`}>{totalBookings}</td>
                  <td className={cellStyle}>
                    <button type="button" title={`View ${name}'s Profile`} className={visitStyle}>
                      <IconArrowUpRight size={22} />
                    </button>
                  </td>
                </m.tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      )}
      <div key={shown} className="mt-4 flex flex-col gap-4 md:hidden">
        {items.map(({ userId, name, email, profileImageUrl, city, createdAt, phoneNumber, totalBookings }, i) => (
          <Reveal key={userId} order={i / 2} among={among}>
            <div onClick={() => navigate(`/profile/${userId}`)} className="bg-zinc-900 rounded-xl outlined p-5 cursor-pointer">
              <div className="flex items-center gap-4">
                <Avatar name={name} image={profileImageUrl} className="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold">{name}</p>
                  <p className="text-sm text-gray-300 wrap-anywhere">{email}</p>
                  <p className="text-sm text-gray-300">{city && `${city}, `}since {toDate(createdAt, "long")}</p>
                </div>
                <button type="button" title={`View ${name}'s Profile`} className={`self-start ${visitStyle}`}>
                  <IconArrowUpRight size={22} />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-zinc-700 pt-4">
                <div>
                  <p className="text-sm text-gray-400">Bookings</p>
                  <p className="text-xl font-bold">{totalBookings}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Contact No.</p>
                  <p className="font-bold">{phoneNumber || "—"}</p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Pagination page={page} pages={pages} onChange={setPage} className="pt-8 md:pt-4" />
    </>
  )
}