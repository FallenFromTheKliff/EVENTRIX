import { useState } from "react";
import { Link, useParams } from "react-router";
import { IconArrowLeft, IconCake, IconCalendarPlus, IconEye, IconGenderBigender, IconLock, IconMail, IconMapPin, IconPencil, IconPhone, IconStarFilled, IconTicket } from "@tabler/icons-react";

import { useAuth } from "../store/useAuth";

import { tilt } from "../animations/presses";
import { traitStyle } from "../data/details";
import { toDate } from "../utils/dates";
import { actionStyle, badgeStyle, emptyStyle, messageStyle, titleStyle } from "../utils/styles";

import useAnimated from "../hooks/useAnimated";
import usePagination from "../hooks/usePagination";
import useProfileDetails from "../hooks/useProfileDetails";

import ProfileEditor from "../components/auth/ProfileEditor";
import EventCard from "../components/events/EventCard";
import Pagination from "../components/ui/Pagination";
import Popups from "../components/ui/Popups";
import Loading from "../components/ui/Loading";
import Reveal from "../components/ui/Reveal";
import StatCard from "../components/ui/StatCard";
import Stars from "../components/ui/Stars";

import Placeholder from "../assets/images/EVENTRIX-Placeholder.webp";

export default function Profile() {
  const { id } = useParams();
  const role = useAuth(({ user }) => user.role);
  const { profile, stats, favorites, review, error } = useProfileDetails(id);
  const { page, shown, pages, setPage, items } = usePagination(favorites, 4);
  const animated = useAnimated("presses");
  const [editing, setEditing] = useState(role === "ADMIN" && !id);

  if (error) return <p className={messageStyle}>{error}</p>;
  if (!profile) return <Loading>profile</Loading>;
  if (editing) return <ProfileEditor onExit={() => setEditing(false)} />;

  return (
    <div>
      <title>{`${profile.name} | EVENTRIX`}</title>
      {id && (
        <div className="mb-8 flex border-b-4 border-zinc-900">
          <h2 className={`flex flex-wrap items-center gap-x-3 ${titleStyle}`}>
            <Link to="/dashboard" state={{ tab: "USERS" }} className="flex items-center gap-3 transition duration-200 hover:brightness-50">
              <IconArrowLeft size={32} />
              <Reveal variant="type">USERS</Reveal>
            </Link>
            <span>/ <Reveal variant="type">{profile.name}</Reveal></span>
          </h2>
        </div>
      )}
      <div className="grid items-start gap-8 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <Reveal variant="left">
          <div {...animated(tilt)}>
            <div className={`flex flex-col ${id ? "bg-zinc-900" : "bg-zinc-800 max-md:notch-y md:max-xl:notch-x xl:notch-y"} overflow-hidden rounded-xl outlined transition-transform duration-200 [--cut:calc(100%-220px)] [--low:104px] md:max-xl:flex-row`}>
              <div className="flex shrink-0 flex-col items-center justify-center gap-5 bg-linear-to-b from-cyan-500 to-blue-950 text-center text-white p-6 sm:p-8 md:max-xl:w-64 light:to-blue-600">
                <img
                  src={profile.profileImageUrl || Placeholder}
                  alt={profile.name}
                  className="size-40 rounded-full object-cover md:max-xl:size-36 xl:size-56"
                />
                <h1 className="text-3xl font-bold wrap-anywhere md:max-xl:text-2xl">{profile.name}</h1>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-6 p-5 sm:p-8 md:max-xl:justify-center md:max-xl:p-6">
                <p className="text-gray-300 wrap-anywhere whitespace-pre-line">{profile.about || "Nothing written here yet..."}</p>
                <div className="grid gap-5 border-t border-zinc-700 pt-6 sm:max-xl:grid-cols-2">
                  {id && profile.privateProfile ? (
                    <p className="flex items-center gap-4">
                      <IconLock size={22} className="shrink-0 text-cyan-400" />
                      This USER keeps their details private.
                    </p>
                  ) : [
                    { label: "Email", value: profile.email, icon: IconMail },
                    { label: "Contact No.", value: profile.phoneNumber, icon: IconPhone },
                    { label: "Location", value: profile.city, icon: IconMapPin },
                    { label: "Birthday", value: profile.birthday && toDate(`${profile.birthday}T00:00`, "long"), icon: IconCake },
                    { label: "Gender", value: profile.gender, icon: IconGenderBigender },
                    { label: "Visibility", value: profile.privateProfile ? "Private" : "Public", icon: IconEye }
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} className="flex items-center gap-4">
                      <Icon size={22} className="shrink-0 text-cyan-400" />
                      <div className="min-w-0">
                        <p className="text-sm text-gray-400">{label}</p>
                        <p className="font-semibold wrap-anywhere">{value || "Not added"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {!id && (
                <div className="flex h-(--low) shrink-0 items-center border-t-2 border-dashed border-zinc-600 px-5 sm:px-8 md:max-xl:h-auto md:max-xl:w-55 md:max-xl:border-t-0 md:max-xl:border-l-2 md:max-xl:px-6">
                  <button type="button" onClick={() => setEditing(true)} className={`${actionStyle} w-full bg-cyan-500 text-white`}>
                    <IconPencil size={20} />
                    EDIT PROFILE
                  </button>
                </div>
              )}
            </div>
          </div>
        </Reveal>
        <div className="flex min-w-0 flex-col gap-8">
          {stats && (
            <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
              <StatCard icon={IconTicket} order={0} label="Total Bookings Made" value={stats.totalBookings} />
              <StatCard icon={IconCalendarPlus} order={1} label="Member Since" value={toDate(stats.joinedAt, "medium")} />
              <StatCard icon={IconStarFilled} order={2} label="Average Stars from Reviews" value={stats.averageStars} format={(stars) => stars.toFixed(1)} />
            </div>
          )}
          {(stats || (id && profile.privateProfile)) && (
            <Reveal className={`${id ? "bg-zinc-900" : "bg-zinc-800"} rounded-xl outlined p-5 sm:p-6`}>
              <h2 className="border-b border-zinc-700 pb-4 text-xl font-bold">Latest Review</h2>
              {review ? (
                <>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <h3 className="text-lg font-bold">{review.eventTitle}</h3>
                    <Stars value={review.stars} />
                    <p className={`${badgeStyle} ${traitStyle(review.trait)}`}>{review.trait}</p>
                    <p className="text-sm text-gray-400 sm:ml-auto">{toDate(review.createdAt, "long")}</p>
                  </div>
                  {review.notes && <p className="mt-3 text-gray-300 wrap-anywhere">{review.notes}</p>}
                </>
              ) : (
                <p className={emptyStyle}>{id && profile.privateProfile ? "This USER keeps their reviews private." : "No reviews yet..."}</p>
              )}
            </Reveal>
          )}
          <section>
            <div className="flex items-end justify-between gap-4 border-b-4 border-zinc-900">
              <h2 className={titleStyle}>
                <Reveal variant="type">Favorite Events</Reveal>
              </h2>
              <p className="pb-3 text-gray-300">{favorites.length} event(s)</p>
            </div>
            {favorites.length ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 2xl:grid-cols-4">
                <Popups key={shown} mode="popLayout">
                  {items.map((event, i) => (
                    <Reveal key={event.eventId} order={i} among={items.length} className="h-full">
                      <EventCard event={event} role={role} />
                    </Reveal>
                  ))}
                </Popups>
              </div>
            ) : (
              <p className={emptyStyle}>{id && profile.privateProfile ? "This USER keeps their favorite events private." : "No favorite events yet..."}</p>
            )}
            <Pagination page={page} pages={pages} among={items.length} onChange={setPage} className="pt-8" />
          </section>
        </div>
      </div>
    </div>
  )
}