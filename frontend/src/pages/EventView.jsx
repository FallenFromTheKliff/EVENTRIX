import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { IconArrowLeft, IconCalendarEvent, IconClock, IconCurrencyPeso, IconFileText, IconMapPin, IconTag } from "@tabler/icons-react";

import { useCart } from "../store/useCart";

import { backLabels } from "../data/navbox";
import { defaultTicketQuantity } from "../data/details";
import { paymentMethods } from "../data/payment";
import { totalPrice, validSeats, isClosed, isSoldOut } from "../utils/tickets";
import { toDate, toTime } from "../utils/dates";
import { segmentRow, segmentStyle, buttonStyle, tagStyle, titleStyle } from "../utils/styles";

import useEventDetails from "../hooks/useEventDetails";
import useLoadingText from "../hooks/useLoadingText";
import useMessage from "../hooks/useMessage";
import useSeats from "../hooks/useSeats";

import Reveal from "../components/ui/Reveal";
import ConfirmModal from "../components/ui/ConfirmModal";
import PictureSlider from "../components/events/PictureSlider";
import EventField from "../components/events/EventField";
import Comments from "../components/comments/Comments";

import Placeholder from "../assets/images/EVENTRIX-Placeholder.webp";

const methodStyle = "flex flex-1 items-center justify-center bg-white rounded-md py-3 cursor-pointer transition-colors duration-200 hover:bg-gray-300";

export default function EventView() {
  const { slug } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const event = useEventDetails(slug);
  const { cartItems, addToCart, checkout } = useCart();
  const { tickets, chosen, updateTicket } = useSeats(event?.ticketTypes, state?.cartItemIds ? cartItems.filter(({ id }) => state.cartItemIds.includes(id)) : cartItems);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const segments = state?.payment ? ["Payment"] : event && !state?.from && !isClosed(event) && !isSoldOut(event) ? ["Details", "Seats"] : ["Details"];

  const [slide, setSlide] = useState(0);
  const [segment, setSegment] = useState(segments[0]);
  const [method, setMethod] = useState(paymentMethods[0]);
  const [account, setAccount] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [paying, setPaying] = useState(false);

  if (!event) return null;

  const cartTotal = totalPrice(tickets, "carted");

  const handleAdd = () => runner(async () => {
    try {
      await addToCart(chosen.map(({ id, quantity }) => ({ ticketTypeId: id, quantity: Number(quantity) })));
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
      <Reveal variant="lazy" className="flex flex-col lg:flex-row bg-zinc-800 overflow-hidden rounded-xl mt-8 lg:min-h-180">
        <div className="relative h-80 shrink-0 overflow-hidden sm:h-112 lg:h-auto lg:w-1/2">
          <PictureSlider
            images={event.previewImages.length ? event.previewImages.map(({ imageUrl }) => imageUrl) : [Placeholder]}
            index={slide}
            alt={event.title}
            onChange={setSlide}
          />
        </div>
        <Reveal variant="right" className="flex min-w-0 flex-1 flex-col p-5 sm:p-8">
          <div className={`${segmentRow} border-zinc-900`}>
            {segments.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => setSegment(label)}
                disabled={loading}
                className={`${segmentStyle} ${label === segment ? "border-cyan-500 text-ink" : "border-transparent text-gray-500"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <fieldset disabled={loading} className="mt-6 flex flex-1 min-w-0 flex-col">
            <div className="flex-1">
              <div className={segment === "Details" ? "flex flex-col gap-4" : "hidden"}>
                <h3 className="text-3xl font-bold">
                  <Reveal variant="type">{event.title}</Reveal>
                </h3>
                {event.category && <p className={tagStyle}><IconTag size={18} />{event.category}</p>}
                <EventField type="textarea" name="description" label="Description:" icon={IconFileText} value={event.description ?? ""} readOnly />
                <p className="-mb-3 text-sm">Additional Details:</p>
                <EventField name="eventDate" icon={IconCalendarEvent} value={toDate(event.dateTime)} readOnly />
                <EventField name="eventLocation" icon={IconMapPin} value={event.location} readOnly />
                <div className="grid gap-4 sm:grid-cols-2">
                  <EventField name="doorsOpen" icon={IconClock} value={`Doors Open: ${toTime(event.doorsOpen)}`} readOnly />
                  <EventField name="showTime" icon={IconClock} value={`Show Time: ${toTime(event.showTime)}`} readOnly />
                </div>
              </div>
              <div className={segment === "Seats" ? "space-y-4" : "hidden"}>
                {tickets.map(({ name, price, quantity, availableQuantity, enabled }) => (
                  <div key={name} className="space-y-3">
                    <div className="flex items-center gap-4">
                      <EventField type="toggle" label={name} enabled={enabled} onToggle={() => updateTicket(name, { enabled: !enabled })} />
                      <p className="text-xl font-semibold text-cyan-400">₱{price}</p>
                    </div>
                    <div className={`space-y-3 transition-opacity duration-200 ${enabled ? "" : "opacity-50"}`}>
                      <EventField type="number" name={`${name}Left`} label="Seats Left:" value={availableQuantity} readOnly />
                      <EventField
                        type="number"
                        name={`${name}Quantity`}
                        label="Quantity:"
                        placeholder={`Must be at least ${defaultTicketQuantity}`}
                        min={defaultTicketQuantity}
                        max={availableQuantity}
                        step="1"
                        disabled={!enabled}
                        value={quantity}
                        onChange={(e) => updateTicket(name, { quantity: e.target.value })}
                      />
                    </div>
                  </div>
                ))}
                <div className="border-t border-zinc-700" />
                <EventField type="number" name="totalPrice" label="Total Price:" icon={IconCurrencyPeso} value={totalPrice(chosen, "quantity")} readOnly />
              </div>
              <div className={segment === "Payment" ? "space-y-4" : "hidden"}>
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
              </div>
            </div>
            <div className="flex gap-3 pt-6 sm:gap-6">
              {segment === "Details" && segments.length > 1 && (
                <button type="button" onClick={() => setSegment("Seats")} className={`${buttonStyle} bg-cyan-500`}>
                  NEXT
                </button>
              )}
              {segment === "Seats" && (
                <>
                  <button type="button" onClick={() => setSegment("Details")} className={`${buttonStyle} bg-gray-300 text-black`}>
                    BACK
                  </button>
                  <button type="button" onClick={() => setConfirming(true)} disabled={!validSeats(chosen)} className={`${buttonStyle} bg-green-500`}>
                    ADD TO CART
                  </button>
                </>
              )}
              {segment === "Payment" && (
                <button
                  type="button"
                  onClick={() => setPaying(true)}
                  disabled={cartTotal === 0 || !method.pattern.test(account)}
                  className={`${buttonStyle} bg-green-500`}
                >
                  PAY
                </button>
              )}
            </div>
          </fieldset>
        </Reveal>
      </Reveal>
      {!state?.payment && <div className="mt-12"><Comments eventId={event.eventId} /></div>}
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
    </div>
  );
}