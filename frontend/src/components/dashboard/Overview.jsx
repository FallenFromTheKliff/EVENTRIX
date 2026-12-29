import { useState, useEffect } from "react";
import { Link } from "react-router";
import * as m from "motion/react-m";
import { IconCalendarEvent, IconTicket, IconUsers } from "@tabler/icons-react";

import { useDashboard } from "../../store/useDashboard";
import { useEvents } from "../../store/useEvents";
import { useReviews } from "../../store/useReviews";
import { useTransactions } from "../../store/useTransactions";

import { grow, rise } from "../../animations/entrances";
import { months } from "../../data/details";
import { monthsSince } from "../../utils/dates";
import { toPeso } from "../../utils/tickets";
import { actionStyle, emptyStyle, messageStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

import Loading from "../ui/Loading";
import Counter from "../ui/Counter";
import Reveal from "../ui/Reveal";
import StatCard from "../ui/StatCard";

const cardStyle = "h-full bg-zinc-900 rounded-xl outlined p-5 sm:p-6";
const activity = [
  { label: "Over 3 months", color: "bg-cyan-300 text-black", from: 3, to: Infinity },
  { label: "1 to 3 months", color: "bg-cyan-600 text-white", from: 1, to: 3 },
  { label: "Under 1 month", color: "bg-cyan-800 text-white", from: 0, to: 1 }
];

export default function Overview() {
  const { summary, summaryError, sales, popularEvents, users, refreshSummary, refreshSales, refreshPopularEvents } = useDashboard();
  const { transactions, refreshTransactions } = useTransactions();
  const { reviews, refreshReviews } = useReviews();
  const getPastEvents = useEvents((state) => state.getPastEvents);
  const animated = useAnimated("entrances");
  const [past, setPast] = useState(0);

  useEffect(() => {
    refreshSummary();
    refreshSales();
    refreshPopularEvents();
    refreshTransactions();
    refreshReviews();
    getPastEvents().then(({ length }) => setPast(length)).catch(() => {});
  }, [refreshSummary, refreshSales, refreshPopularEvents, refreshTransactions, refreshReviews, getPastEvents]);

  if (summaryError) return <p className={messageStyle}>{summaryError}</p>;
  if (!summary) return <Loading>dashboard</Loading>;

  const recent = sales.slice(-6);
  const highest = Math.max(...recent.map(({ revenue }) => revenue), 1);
  const mostSold = Math.max(...popularEvents.map(({ ticketsSold }) => ticketsSold), 1);
  const groups = activity.map((group) => {
    const count = users.filter(({ createdAt }) => monthsSince(createdAt) >= group.from && monthsSince(createdAt) < group.to).length;
    return { ...group, count, percent: users.length ? Math.round(count / users.length * 100) : 0 };
  });

  return (
    <div className="mt-8 flex flex-col gap-6">
      <Reveal className="flex bg-linear-to-r from-blue-950 to-cyan-500 text-white rounded-xl [--cut:500px] md:notch-x light:from-blue-800">
        <div className="p-6 md:w-125 md:border-r-2 md:border-dashed md:border-white/40 md:p-8">
          <p>Total Revenue</p>
          <p className="mt-2 text-4xl font-bold sm:text-5xl"><Counter value={summary.totalRevenue} format={toPeso} /></p>
          <p className="mt-3 text-sm">Successful and Completed bookings</p>
        </div>
        <div className="hidden flex-1 items-center justify-end pr-12 md:flex">
          <IconTicket size={128} className="opacity-40" />
        </div>
      </Reveal>
      <div className="grid gap-4 md:grid-cols-3 xl:gap-6">
        <StatCard icon={IconTicket} order={0} label="Total Bookings" value={summary.totalBookings} />
        <StatCard icon={IconCalendarEvent} order={1} label="Total Events" value={summary.totalEvents} />
        <StatCard icon={IconUsers} order={2} label="Total Accounts" value={summary.totalUsers} />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Reveal className="xl:col-span-2">
          <div className={cardStyle}>
            <h3 className="text-xl font-bold">Revenue by month</h3>
            {recent.length ? (
              <div className="mt-6 flex h-72 gap-2">
                {recent.map(({ month, revenue }, i) => (
                  <div key={month} className="flex flex-1 flex-col items-center justify-end">
                    <p className="mb-2 text-xs font-bold sm:text-sm">₱{Number(revenue).toLocaleString("en-US", { notation: "compact" })}</p>
                    <m.div {...animated(rise(i))} className="w-8 origin-bottom bg-cyan-500 rounded-t-sm" style={{ height: `${revenue / highest * 80}%` }} />
                    <p className="w-full border-t border-gray-500 pt-2 text-center text-sm text-gray-300">{months[month.slice(5) - 1].label.slice(0, 3)}</p>
                  </div>
                ))}
              </div>
            ) : <p className={emptyStyle}>No sales yet...</p>}
          </div>
        </Reveal>
        <Reveal>
          <div className={`flex flex-col ${cardStyle}`}>
            <h3 className="text-xl font-bold">Needs an answer</h3>
            <div className="mt-2 flex flex-1 flex-col divide-y divide-zinc-700">
              {[
                { count: transactions.filter(({ status }) => status === "PROCESSING").length, text: "cancellation(s) waiting", to: "/transactions" },
                { count: reviews.filter(({ reply }) => !reply).length, text: "Review(s) without a reply", to: "/reception" },
                { count: past, text: "finished event(s) to archive", to: "/events" }
              ].map(({ count, text, to }) => (
                <div key={to} className="flex flex-1 items-center gap-4 py-4">
                  <p className={`min-w-8 text-4xl font-bold ${count ? "text-yellow-500" : "text-gray-400"}`}>{count}</p>
                  <p className="flex-1">{text}</p>
                  <Link to={to} className={`${actionStyle} bg-yellow-500 text-white text-sm !py-2`}>OPEN</Link>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Reveal>
          <div className={cardStyle}>
            <h3 className="text-xl font-bold">Popular events</h3>
            <p className="text-sm text-gray-300">Tickets sold in the last 7 days</p>
            <div className="mt-5 space-y-4">
              {popularEvents.map(({ eventId, eventTitle, ticketsSold }, i) => (
                <div key={eventId} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-3 sm:grid-cols-[15rem_1fr_3.5rem] sm:gap-4">
                  <p className="leading-tight">{eventTitle}</p>
                  <m.div {...animated(grow(i))} className="h-4 origin-left bg-cyan-500 rounded-r-sm" style={{ width: `${ticketsSold / mostSold * 100}%` }} />
                  <p className="text-right font-bold">{ticketsSold.toLocaleString()}</p>
                </div>
              ))}
              {!popularEvents.length && <p className={emptyStyle}>No tickets sold this week...</p>}
            </div>
          </div>
        </Reveal>
        <Reveal>
          <div className={`flex flex-col ${cardStyle}`}>
            <h3 className="text-xl font-bold">USER activity</h3>
            <p className="text-sm text-gray-300">Time on EVENTRIX since joining</p>
            <div className="mt-6 flex h-12 gap-0.5 overflow-hidden text-lg font-bold rounded-md">
              {groups.filter(({ count }) => count).map(({ label, color, percent }) => (
                <span key={label} className={`flex items-center px-2 sm:px-4 ${color}`} style={{ width: `${percent}%` }}>{percent}%</span>
              ))}
            </div>
            <div className="mt-6 grid flex-1 content-center gap-4 sm:grid-cols-3">
              {groups.map(({ label, color, count }) => (
                <div key={label} className="flex gap-3">
                  <span className={`mt-1.5 size-3 shrink-0 rounded-sm ${color}`} />
                  <div>
                    <p className="font-bold">{label}</p>
                    <p className="text-sm text-gray-300">{count} USER(s)</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}