import { contacts, faqs } from "../data/support";
import { titleStyle } from "../utils/styles";

import ContactStrip from "../components/ui/ContactStrip";
import Reveal from "../components/ui/Reveal";

export default function SupportFAQs() {
  return (
    <div className="space-y-12">
      <title>Support | EVENTRIX</title>
      <section>
        <div className="flex border-b-4 border-zinc-900">
          <h2 className={titleStyle}>
            <Reveal variant="type">Support</Reveal>
          </h2>
        </div>
        <Reveal className="mt-8">
          <ContactStrip contacts={contacts} className="bg-zinc-800" />
        </Reveal>
      </section>
      <section>
        <div className="flex border-b-4 border-zinc-900">
          <h2 className={titleStyle}>
            <Reveal variant="type">FAQs</Reveal>
          </h2>
        </div>
        <div className="mt-8 grid gap-4 sm:gap-6 md:grid-cols-2">
          {faqs.map(({ question, answer }, i) => (
            <Reveal key={question} className="flex gap-4 bg-zinc-800 rounded-xl outlined p-5 sm:gap-5 sm:p-6">
              <span className="flex size-10 shrink-0 items-center justify-center bg-cyan-500 text-white font-bold rounded-full">{i + 1}</span>
              <div>
                <h3 className="text-lg leading-snug font-bold">{question}</h3>
                <p className="mt-1 text-gray-300">{answer}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  )
}