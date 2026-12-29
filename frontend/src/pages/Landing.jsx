import { Link } from "react-router";
import { IconArrowRight, IconCreditCard, IconSearch, IconTicket } from "@tabler/icons-react";

import { contacts, faqs } from "../data/support";
import { actionStyle } from "../utils/styles";

import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import ContactStrip from "../components/ui/ContactStrip";
import Reveal from "../components/ui/Reveal";

import PosterWeeknd from "../assets/images/Poster-Weeknd.webp";
import PosterTaylor from "../assets/images/Poster-Taylor.webp";
import PosterMJ from "../assets/images/Poster-MJ.webp";

const posterStyle = "absolute h-64 brightness-60 sm:h-104 lg:h-[min(36rem,60vh)]";
const sectionStyle = "scroll-mt-20 px-6 pt-12 pb-10 text-gray-600 lg:px-16";
const headingStyle = "text-4xl font-bold text-gray-900 sm:text-5xl";
const guide = [
  { title: "Browse", text: "Search by name, category or date", icon: IconSearch },
  { title: "Book", text: "Choose STANDARD or VIP tickets", icon: IconTicket },
  { title: "Pay", text: "Check out with GCash or PayPal", icon: IconCreditCard }
];

export default function Landing() {
  return (
    <div className="bg-white">
      <Header />
      <main>
        <section id="home" className="bg-landing bg-cover bg-center text-white overflow-hidden">
          <div className="grid min-h-screen items-center gap-10 px-6 pt-32 pb-14 lg:grid-cols-2 lg:px-16">
            <div className="flex flex-col items-center text-center transition duration-500 starting:opacity-0 starting:-translate-x-12 lg:items-start lg:text-left">
              <h1 className="w-fit">
                <span className="block text-2xl sm:text-4xl xl:text-5xl 2xl:text-6xl">Your next unforgettable</span>
                <span className="mt-3 block text-5xl sm:text-8xl lg:-translate-x-2 lg:text-7xl xl:text-8xl 2xl:text-9xl">EXPERIENCE</span>
                <span className="mt-3 block text-2xl sm:text-4xl xl:text-5xl 2xl:text-6xl">is just one click away.</span>
                <span className="my-7 block h-1 w-full bg-white" />
              </h1>
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
                <p className="text-2xl lg:text-3xl">Start your journey today!</p>
                <Link to="/auth" state={{ mode: "register" }} className={`${actionStyle} bg-yellow-500 text-lg lg:text-xl`}>
                  REGISTER HERE
                  <IconArrowRight size={24} />
                </Link>
              </div>
            </div>
            <div className="relative flex h-88 items-center justify-center transition-opacity duration-500 starting:opacity-0 sm:h-124 lg:h-[70vh]">
              <img src={PosterTaylor} alt="Taylor Swift" className={`${posterStyle} -translate-x-24 -rotate-6 sm:-translate-x-36 xl:-translate-x-44`} />
              <img src={PosterWeeknd} alt="The Weeknd" className={`${posterStyle} translate-x-24 rotate-6 sm:translate-x-36 xl:translate-x-44`} />
              <img src={PosterMJ} alt="Michael Jackson" className="relative h-80 shadow-2xl sm:h-120 lg:h-[min(42rem,70vh)]" />
            </div>
          </div>
        </section>
        <section id="about" className={sectionStyle}>
          <Reveal>
            <h2 className={headingStyle}>About Us</h2>
            <div className="mt-4 h-1 w-20 bg-cyan-500" />
            <div className="mt-10 grid gap-10 xl:grid-cols-5 xl:gap-16">
              <div className="space-y-6 text-lg leading-relaxed sm:text-2xl sm:leading-relaxed xl:col-span-3">
                <p>
                  <strong className="font-semibold text-gray-900">EVENTRIX</strong>{" "}
                  is your gateway to unforgettable experiences across the Philippines. We make it easy to explore, discover, and book tickets for concerts, festivals,
                  theater shows, and live performances happening on stages nationwide!
                </p>
                <p>
                  Whether you're a music lover, theater enthusiast, or just looking for something exciting to do, EVENTRIX connects you directly with events that bring
                  people together through art, culture, and entertainment.
                </p>
                <p>
                  Our mission is to provide a seamless and secure ticketing experience, from browsing your favorite shows to securing your spot in seconds! With EVENTRIX,
                  your next big moment is only a few clicks away.
                </p>
              </div>
              <div className="flex flex-col gap-4 md:max-xl:flex-row xl:col-span-2 xl:gap-5">
                {guide.map(({ title, text, icon: Icon }) => (
                  <div key={title} className="flex flex-1 items-center gap-5 bg-slate-900 text-ink rounded-xl p-5 sm:p-6 light:bg-slate-100">
                    <Icon size={48} className="shrink-0 text-cyan-400" />
                    <div>
                      <h3 className="text-xl font-bold lg:text-2xl">{title}</h3>
                      <p className="text-gray-300">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>
        <section id="support" className={sectionStyle}>
          <Reveal>
            <h2 className={headingStyle}>Support Us</h2>
            <div className="mt-4 h-1 w-20 bg-cyan-500" />
            <ContactStrip contacts={contacts} className="mt-10 bg-slate-900 light:bg-slate-100" />
          </Reveal>
        </section>
        <section id="questions" className={`${sectionStyle} min-h-screen`}>
          <Reveal>
            <h2 className={headingStyle}>FAQs</h2>
            <div className="mt-4 h-1 w-20 bg-cyan-500" />
            <div className="mt-10 grid gap-x-16 gap-y-8 text-lg sm:text-xl sm:leading-8 lg:grid-cols-2">
              {faqs.map(({ question, answer }, i) => (
                <div key={question} className="border-t-2 border-gray-200 pt-6">
                  <h3 className="text-xl font-bold text-gray-900 sm:text-2xl">Q{i + 1}: {question}</h3>
                  <p className="mt-3">{answer}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </div>
  )
}