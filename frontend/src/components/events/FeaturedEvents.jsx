import { useEffect } from "react";

import { useEvents } from "../../store/useEvents";

import { landingHeading, landingSection } from "../../utils/styles";

import Reveal from "../ui/Reveal";
import EventCard from "./EventCard";

const { refreshFeatured } = useEvents.getState();
const ghosts = ["", "max-sm:hidden", "max-xl:hidden", "max-xl:hidden"];

export default function FeaturedEvents() {
  const featured = useEvents((state) => state.featured);

  useEffect(() => {
    refreshFeatured();
  }, []);

  return (
    <section id="events" className={landingSection}>
      <Reveal>
        <h2 className={landingHeading}>Featured Events</h2>
        <div className="mt-4 h-1 w-20 bg-cyan-500" />
      </Reveal>
      <div className="relative mt-10 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        {featured.length ? featured.map((event, i) => (
          <Reveal key={event.eventId} order={i} className="h-full">
            <EventCard event={event} />
          </Reveal>
        )) : (
          <>
            {ghosts.map((hidden, i) => (
              <div key={i} className={`h-136 bg-slate-100 overflow-hidden rounded-xl ${hidden}`}>
                <div className="h-72 bg-slate-200" />
              </div>
            ))}
            <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-lg font-semibold text-gray-900 sm:text-2xl">
              Getting things ready for you! Why don't you scroll around for a while...
            </p>
          </>
        )}
      </div>
    </section>
  )
}