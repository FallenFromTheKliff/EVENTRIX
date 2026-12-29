import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import * as m from "motion/react-m";
import { IconArmchair, IconArrowLeft, IconCurrencyPeso, IconMapPin, IconMinus, IconPlus, IconTag, IconTicket } from "@tabler/icons-react";

import { useCart } from "../store/useCart";

import { segment as moveSegment } from "../animations/transitions";
import { backLabels } from "../data/navbox";
import { lowTickets } from "../data/details";
import { paymentMethods } from "../data/payment";
import { categoryIcons, ticketBadges } from "../data/statcheck";
import { totalPrice, toPeso, isClosed, isSoldOut } from "../utils/tickets";
import { buttonStyle, titleStyle } from "../utils/styles";

import useAnimated from "../hooks/useAnimated";
import useEventDetails from "../hooks/useEventDetails";
import useLoadingText from "../hooks/useLoadingText";
import useMessage from "../hooks/useMessage";
import useSide from "../hooks/useSide";
import useTickets from "../hooks/useTickets";

import Reveal from "../components/ui/Reveal";
import Counter from "../components/ui/Counter";
import Segments from "../components/ui/Segments";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";
import EventField from "../components/events/EventField";
import EventPreview from "../components/events/EventPreview";
import Schedule from "../components/events/Schedule";
import TicketStub from "../components/events/TicketStub";
import Comments from "../components/comments/Comments";

const methodStyle = "flex flex-1 items-center justify-center bg-white rounded-md py-3 cursor-pointer transition-colors duration-200 hover:bg-gray-300";

const stepStyle = "flex size-11 shrink-0 items-center justify-center bg-cyan-500 text-white rounded-md transition duration-200 enabled:cursor-pointer enabled:hover:brightness-50 disabled:cursor-not-allowed disabled:opacity-50";

export default function EventView() {
  const { slug } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const event = useEventDetails(slug);
  const { cartItems, addToCart, checkout } = useCart();
  const { tickets, chosen, changeQuantity } = useTickets(event?.ticketTypes, state?.cartItemIds ? cartItems.filter(({ id }) => state.cartItemIds.includes(id)) : cartItems);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const segments = state?.payment ? ["Payment"] : event && !state?.from && !isClosed(event) && !isSoldOut(event) ? ["Details", "Tickets"] : ["Details"];

  const [picture, setPicture] = useState(0);
  const [segment, setSegment] = useState(segments[0]);
  const [method, setMethod] = useState(paymentMethods[0]);
  const [account, setAccount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [paying, setPaying] = useState(false);

  const side = useSide(segments.indexOf(segment));
  const animated = useAnimated("transitions");

  if (!event) return null;

  const cartTotal = totalPrice(tickets, "carted");
  const count = chosen.reduce((sum, { quantity }) => sum + quantity, 0);
  const slide = (label) => moveSegment(segment === label, side);
  const CategoryIcon = categoryIcons[event.category] ?? IconTag;

  const handleAdd = () => runner(async () => {
    try {
      await addToCart(chosen.map(({ id, quantity }) => ({ ticketTypeId: id, quantity })));
      succeed("Added to cart!");
    } catch (error) {
      fail("Failed to add to cart!", error);
    } finally {
      setConfirming(false);
    }
  });

  const handlePay = () => runner(async () => {
    try {
      await checkout({ paymentMethod: method.label, referenceNumber: account, cartItemIds: state.cartItemIds });
      succeed("Payment successful!");
    } catch (error) {
      fail("Payment failed!", error);
    } finally {
      setPaying(false);
    }
  });

  const handleClose = () => {
    closeMessage();
    if (message?.type === "success") navigate(state?.payment ? "/bookings" : "/events");
  };

  return (
    <div>
      <title>{`${event.title} | EVENTRIX`}</title>
      <div className="flex border-b-4 border-zinc-900">
        <h2 className={`flex flex-wrap items-center gap-x-3 ${titleStyle}`}>
          <Link to={state?.from ?? "/events"} className="flex items-center gap-3 transition duration-200 hover:brightness-50">
            <IconArrowLeft size={32} />
            <Reveal variant="type">{backLabels[state?.from] ?? "Events"}</Reveal>
          </Link>
          <span>/ <Reveal variant="type">{event.title}</Reveal></span>
        </h2>
      </div>
      <div className="flex flex-col lg:flex-row bg-zinc-800 overflow-hidden rounded-xl outlined mt-8 lg:min-h-180">
        <EventPreview
          eventId={event.eventId}
          photo={event.thumbnailUrl}
          title={event.title}
          category={event.category}
          dateTime={event.dateTime}
          showTime={event.showTime ?? event.dateTime}
          location={event.location}
          images={event.previewImages?.map(({ imageUrl }) => imageUrl) ?? []}
          index={picture}
          onChange={setPicture}
        />
        <Reveal variant="right" className="flex min-w-0 flex-1 flex-col p-5 sm:p-8">
          <Segments
            labels={segments}
            active={segments.indexOf(segment)}
            disabled={loading}
            className="border-zinc-900 max-sm:justify-start max-sm:gap-6 max-sm:text-base"
            onPick={(i) => setSegment(segments[i])}
          />
          <fieldset disabled={loading} className="mt-6 flex flex-1 min-w-0 flex-col">
            <div className="flex flex-1 flex-col">
              <m.div {...animated(slide("Details"))} className={segment === "Details" ? "flex flex-1 flex-col gap-5" : "hidden"}>
                <h3 className="text-3xl font-bold wrap-break-word max-lg:hidden">
                  <Reveal variant="type">{event.title}</Reveal>
                </h3>
                {event.category && <p className="flex w-fit items-center gap-2 bg-cyan-500/20 text-sm text-cyan-400 rounded-md px-3 py-1 max-lg:hidden"><CategoryIcon size={18} />{event.category}</p>}
                {event.description && <p className="text-gray-300 whitespace-pre-line wrap-break-word">{event.description}</p>}
                <Schedule role="USER" dateTime={event.dateTime} doorsOpen={event.doorsOpen} showTime={event.showTime}>
                  <p className="flex items-center gap-2"><IconMapPin size={20} className="text-cyan-400" />{event.location}</p>
                </Schedule>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t-2 border-dashed border-zinc-600 pt-4">
                  <div>
                    <p className="text-sm text-gray-400">Tickets from</p>
                    <p className="text-3xl font-bold">{toPeso(event.price, 0)}</p>
                  </div>
                  <div className="flex gap-2">
                    {tickets.map(({ name }) => {
                      const { color, icon: TicketIcon } = ticketBadges[name];
                      return <p key={name} className={`flex items-center gap-1.5 ${color} text-sm font-bold rounded-md px-3 py-1`}><TicketIcon size={18} />{name}</p>;
                    })}
                  </div>
                </div>
              </m.div>
              <m.div {...animated(slide("Tickets"))} className={segment === "Tickets" ? "flex flex-1 flex-col gap-5" : "hidden"}>
                {tickets.map((ticket) => (
                  <TicketStub key={ticket.name} name={ticket.name} role="USER">
                    <div className="min-w-0 space-y-1">
                      <p className="text-2xl font-bold">{toPeso(ticket.price, 0)}</p>
                      {ticket.description && <p className="flex items-center gap-2 text-sm text-gray-300"><IconArmchair size={18} className="shrink-0 text-cyan-400" />{ticket.description}</p>}
                    </div>
                    {ticket.availableQuantity > 0 ? (
                      <div className="flex shrink-0 items-center justify-between gap-3 @lg:flex-col @lg:items-end">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title={`Fewer ${ticket.name} tickets`}
                            onClick={() => changeQuantity(ticket, ticket.quantity - 1)}
                            disabled={!ticket.quantity}
                            className={stepStyle}
                          >
                            <IconMinus size={20} />
                          </button>
                          <input
                            inputMode="numeric"
                            name={`${ticket.name}Quantity`}
                            title={`${ticket.name} tickets`}
                            value={ticket.quantity}
                            onChange={(e) => changeQuantity(ticket, e.target.value)}
                            className="w-16 text-center text-2xl font-bold rounded-md focus:outline-2 focus:outline-cyan-500"
                          />
                          <button
                            type="button"
                            title={`More ${ticket.name} tickets`}
                            onClick={() => changeQuantity(ticket, ticket.quantity + 1)}
                            disabled={ticket.quantity === ticket.availableQuantity}
                            className={stepStyle}
                          >
                            <IconPlus size={20} />
                          </button>
                        </div>
                        <p className={`flex items-center gap-2 text-sm ${ticket.availableQuantity > lowTickets ? "text-gray-300" : "text-yellow-500"}`}>
                          <IconTicket size={18} />
                          {ticket.availableQuantity} left
                        </p>
                      </div>
                    ) : <p className="shrink-0 font-bold text-red-500">SOLD OUT</p>}
                  </TicketStub>
                ))}
                <div className="mt-auto flex items-end justify-between gap-4 border-t-2 border-dashed border-zinc-600 pt-4">
                  <p className="text-gray-300">{count} ticket{count === 1 ? "" : "s"}</p>
                  <p className="text-3xl font-bold"><Counter value={totalPrice(chosen, "quantity")} format={(total) => toPeso(total, 0)} /></p>
                </div>
              </m.div>
              <m.div {...animated(slide("Payment"))} className={segment === "Payment" ? "space-y-4" : "hidden"}>
                <div className="flex gap-4">
                  {paymentMethods.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setMethod(item);
                        setAccount("");
                      }}
                      className={`${methodStyle} ${method === item ? "ring-4 ring-cyan-500" : ""}`}
                    >
                      <img src={item.image} alt={item.label} className="h-8" />
                    </button>
                  ))}
                </div>
                <EventField
                  name="account"
                  label={method.field}
                  placeholder={method.placeholder}
                  maxLength={method.maxLength}
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                />
                <div className="border-t border-zinc-700" />
                {tickets.map(({ name, carted }) => (
                  <EventField key={name} type="ticket" name={`${name}Info`} label={name} value={carted} />
                ))}
                <EventField type="number" name="cartTotal" label="Total Price:" icon={IconCurrencyPeso} value={cartTotal} readOnly />
              </m.div>
            </div>
            <div className="flex gap-3 pt-6 sm:gap-6">
              {segment === "Details" && segments.length > 1 && (
                <button type="button" onClick={() => setSegment("Tickets")} className={`${buttonStyle} bg-cyan-500 text-white`}>
                  NEXT
                </button>
              )}
              {segment === "Tickets" && (
                <>
                  <button type="button" onClick={() => setSegment("Details")} className={`${buttonStyle} bg-gray-300 text-black`}>
                    BACK
                  </button>
                  <button type="button" onClick={() => setConfirming(true)} disabled={!count} className={`${buttonStyle} bg-green-500 text-white`}>
                    ADD TO CART
                  </button>
                </>
              )}
              {segment === "Payment" && (
                <button
                  type="button"
                  onClick={() => setPaying(true)}
                  disabled={cartTotal === 0 || !method.pattern.test(account)}
                  className={`${buttonStyle} bg-green-500 text-white`}
                >
                  PAY
                </button>
              )}
            </div>
          </fieldset>
        </Reveal>
      </div>
      {!state?.payment && <div className="mt-12"><Comments eventId={event.eventId} /></div>}
      <Popups>
        {confirming && (
          <ConfirmModal
            message="Add to cart?"
            description="The selected tickets will be added to your cart."
            confirmText={texter("ADD", "ADDING")}
            loading={loading}
            onConfirm={handleAdd}
            onClose={() => setConfirming(false)}
          />
        )}
        {paying && (
          <ConfirmModal
            message="Proceed to payment?"
            description="This will pay for the selected tickets and book them."
            confirmText={texter("PAY", "PAYING")}
            loading={loading}
            onConfirm={handlePay}
            onClose={() => setPaying(false)}
          />
        )}
        {message && <ConfirmModal {...message} onClose={handleClose} />}
      </Popups>
    </div>
  );
}