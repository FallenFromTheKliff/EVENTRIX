import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import * as m from "motion/react-m";
import { IconArrowLeft, IconArmchair, IconCheck, IconLock, IconPencil, IconPlus, IconTrash, IconX, IconCalendar, IconCategory, IconMapPin, IconFileText, IconTicket, IconCurrencyPeso, IconArchive } from "@tabler/icons-react";

import { useEvents } from "../../store/useEvents";

import { grow } from "../../animations/entrances";
import { segment } from "../../animations/transitions";
import { steps, categories, cities, defaultTicketPrice, defaultTicketQuantity, descriptionLimit, lockDays, seatingWords } from "../../data/details";
import { backLabels } from "../../data/navbox";
import { eventStatuses } from "../../data/statcheck";
import { emptyEventValues, eventFormValues, filled } from "../../utils/events";
import { countWords, findTicket, priceRange, selectedTickets, ticketCount, toPeso, totalPrice, validTicketSetup } from "../../utils/tickets";
import { dateTaken, doorsOpenAt, startsWithin, toDate, toTime } from "../../utils/dates";
import { actionStyle, buttonStyle, titleStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";
import useEventDetails from "../../hooks/useEventDetails";
import useEventPictures from "../../hooks/useEventPictures";
import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useSide from "../../hooks/useSide";
import useTicketSales from "../../hooks/useTicketSales";
import useUnsaved from "../../hooks/useUnsaved";
import useVenueDates from "../../hooks/useVenueDates";

import Reveal from "../../components/ui/Reveal";
import EventCard from "../../components/events/EventCard";
import EventField from "../../components/events/EventField";
import EventPreview from "../../components/events/EventPreview";
import PictureGrid from "../../components/events/PictureGrid";
import Schedule from "../../components/events/Schedule";
import TicketStub from "../../components/events/TicketStub";
import CalendarModal from "../../components/ui/CalendarModal";
import Segments from "../../components/ui/Segments";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Popups from "../../components/ui/Popups";
import Comments from "../../components/comments/Comments";

const { createEvent, updateEvent } = useEvents.getState();
const lockStyle = "flex items-center gap-2 text-sm text-gray-300";
const seatStyle = "mt-1 flex items-center gap-2 text-sm text-gray-300";

export default function EventEditor() {
  const { slug: id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const event = useEventDetails(id);
  const { photo, pictures, first, changed, slide, setSlide, setImage, addPictures, removePicture } = useEventPictures(event);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const { register, handleSubmit, control, reset, setValue, formState: { isDirty } } = useForm({
    defaultValues: emptyEventValues
  });
  const values = useWatch({ control });
  const takenDates = useVenueDates(values.location, event?.eventId);
  const sales = useTicketSales(id && event?.eventId);

  const [step, setStep] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [picking, setPicking] = useState(false);
  const side = useSide(step);
  const animated = useAnimated("transitions");
  const entered = useAnimated("entrances");

  const loaded = !id || Boolean(event?.previewImages);
  const saved = id && event && eventFormValues(event);
  const locked = Boolean(state?.from) || (event && event.status !== "ACTIVE");
  const scheduleLocked = Boolean(saved) && startsWithin(saved.dateTime, saved.showTime, lockDays);
  const moved = !saved || ["dateTime", "showTime", "location"].some((name) => values[name] !== saved[name]);
  const early = moved && startsWithin(values.dateTime, values.showTime, id ? lockDays : 0);
  const taken = dateTaken(values.dateTime, takenDates);
  const tickets = selectedTickets(values.ticketTypes);
  const ready = [
    filled(values.title),
    filled(values.location) && filled(values.dateTime) && filled(values.showTime) && !early && !taken,
    id || validTicketSetup(tickets)
  ];
  const card = {
    title: values.title,
    thumbnailUrl: photo,
    dateTime: values.dateTime && `${values.dateTime}T00:00`,
    showTime: values.showTime && `${values.dateTime}T${values.showTime}`,
    location: values.location,
    status: event?.status ?? "ACTIVE",
    ticketTypes: tickets
  };
  const blocker = useUnsaved((isDirty || changed) && message?.type !== "success");

  useEffect(() => {
    if (event) reset(eventFormValues(event));
  }, [event, reset]);

  const onSubmission = (data) => runner(async () => {
    try {
      await (id ? updateEvent(event.eventId, data, pictures) : createEvent(data, photo, pictures));
      succeed(id ? "Event updated!" : "Event added!");
    } catch (error) {
      fail("Failed to save event!", error);
    } finally {
      setConfirming(false);
    }
  });
  const handleClose = () => {
    closeMessage();
    if (message?.type === "success") navigate("/events");
  };

  return (
    <div>
      <title>{id ? event && `${event.title} | EVENTRIX` : "Add Event | EVENTRIX"}</title>
      <div className="flex border-b-4 border-zinc-900">
        <h2 className={`flex flex-wrap items-center gap-x-3 ${titleStyle}`}>
          {id ? (
            <>
              <Link
                to={state?.from ?? "/events"}
                onClick={(e) => loading && e.preventDefault()}
                className="flex items-center gap-3 transition duration-200 hover:brightness-50"
              >
                <IconArrowLeft size={32} />
                <Reveal variant="type">{backLabels[state?.from] ?? "Manage Events"}</Reveal>
              </Link>
              {event && <span>/ <Reveal variant="type">{event.title}</Reveal></span>}
            </>
          ) : <Reveal variant="type">Add Event</Reveal>}
        </h2>
      </div>
      <Reveal variant="lazy" ready={!id || Boolean(event)} className="flex flex-col lg:flex-row bg-zinc-900 overflow-hidden rounded-xl outlined mt-8 lg:min-h-180">
        {step === 3 ? (
          <div className="flex shrink-0 items-center justify-center bg-zinc-700 bg-stage p-6 light:[--color-zinc-800:#ffffff] lg:w-1/2">
            <div inert className="w-full max-w-88">
              <EventCard event={card} role="USER" />
            </div>
          </div>
        ) : (
          <EventPreview
            {...card}
            eventId={event?.eventId}
            photo={photo}
            images={pictures.map(({ imageUrl }) => imageUrl)}
            index={slide}
            category={values.category}
            price={priceRange(tickets)}
            onChange={setSlide}
          />
        )}
        <Reveal variant="right" className="flex min-w-0 flex-1 flex-col p-5 sm:p-8">
          <Segments
            labels={steps.map((label, i) => `${i + 1}. ${label}`)}
            active={step}
            disabled={!id || loading}
            className="border-zinc-800 max-sm:text-xs lg:max-xl:gap-2 lg:max-xl:text-xs"
            onPick={setStep}
          />
          <form noValidate onSubmit={(e) => e.preventDefault()} className="mt-6 flex flex-1 flex-col">
            <fieldset disabled={locked} className="flex min-w-0 flex-1 flex-col">
              <m.fieldset {...animated(segment(step === 0, side))} disabled={Boolean(id)} className={step === 0 ? "space-y-5" : "hidden"}>
                <EventField
                  stacked
                  label="Event Title:"
                  icon={IconFileText}
                  placeholder="Enter the event title"
                  readOnly={Boolean(id)}
                  {...register("title")}
                />
                <EventField
                  stacked
                  type="select"
                  label="Category:"
                  icon={IconCategory}
                  options={categories}
                  value={values.category}
                  onSelect={(value) => setValue("category", value, { shouldDirty: true })}
                />
                <EventField
                  type="textarea"
                  label="Description:"
                  note={`${values.description.length} / ${descriptionLimit}`}
                  placeholder="Enter a short description of the event"
                  rows={8}
                  maxLength={descriptionLimit}
                  readOnly={Boolean(id)}
                  {...register("description")}
                />
              </m.fieldset>
              <m.div {...animated(segment(step === 1, side))} className={step === 1 ? "space-y-5" : "hidden"}>
                <fieldset disabled={!loaded}>
                  <PictureGrid
                    pictures={pictures}
                    slide={slide - first}
                    limit={4}
                    onSlide={(index) => setSlide(index + first)}
                    onPick={addPictures}
                    onRemove={removePicture}
                    onError={fail}
                  />
                </fieldset>
                <fieldset disabled={scheduleLocked} className="space-y-5">
                  <EventField
                    stacked
                    type="select"
                    label="Location:"
                    icon={IconMapPin}
                    all="Select a location"
                    options={cities}
                    value={values.location}
                    onSelect={(value) => setValue("location", value, { shouldDirty: true })}
                  />
                  <div>
                    <p className="mb-1 text-sm">Schedule:</p>
                    <Schedule role="ADMIN" dateTime={card.dateTime} doorsOpen={doorsOpenAt(values.dateTime, values.showTime)} showTime={card.showTime}>
                      <p>{card.dateTime ? toDate(card.dateTime).replace(/, \d+$/, "") : "No date yet"}</p>
                      <button type="button" onClick={() => setPicking(true)} className={`${actionStyle} bg-cyan-500 text-white px-4 py-2.5 text-sm`}>
                        <IconCalendar size={20} />
                        {card.dateTime ? "CHANGE" : "SET DATE"}
                      </button>
                    </Schedule>
                    {(early || taken) && (
                      <p className="text-red-500 text-sm mt-1.5">
                        {taken ? "Location is unavailable on or beside that date!" : id ? `The new date must be at least ${lockDays} days away!` : "Date cannot be earlier than now!"}
                      </p>
                    )}
                    {scheduleLocked && <p className={`${lockStyle} mt-1.5`}><IconLock size={18} className="shrink-0 text-yellow-500" />The location, date and show time are locked within {lockDays} days of the event.</p>}
                  </div>
                </fieldset>
              </m.div>
              <m.div {...animated(segment(step === 2, side))} className={step === 2 ? "flex flex-1 flex-col gap-5" : "hidden"}>
                {id ? (
                  <>
                    <p className={lockStyle}><IconLock size={18} className="shrink-0 text-yellow-500" />Tickets can't change after an event is added.</p>
                    {tickets.map(({ name, price, description }) => {
                      const { total, sold } = findTicket(sales, name) ?? { total: 0, sold: 0 };
                      const percent = total ? Math.round(sold / total * 100) : 0;
                      return (
                        <TicketStub key={name} name={name} role="ADMIN">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                              <p className="text-2xl font-bold">{toPeso(price, 0)}</p>
                              <p className="text-sm text-gray-300">Earned <strong className="text-base text-ink">{toPeso(sold * price, 0)}</strong></p>
                            </div>
                            {description && <p className={seatStyle}><IconArmchair size={18} className="shrink-0 text-cyan-400" />{description}</p>}
                            <div className="mt-3 flex items-baseline justify-between gap-3">
                              <p className="text-sm text-gray-300"><strong className="text-xl text-ink">{sold}</strong> of {total} sold</p>
                              <p className="text-sm font-bold">{percent}%</p>
                            </div>
                            <div className="mt-2 h-3 bg-white/15 overflow-hidden rounded-sm light:bg-slate-300">
                              <m.div {...entered(grow(0))} className="h-full origin-left bg-cyan-500" style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        </TicketStub>
                      );
                    })}
                  </>
                ) : values.ticketTypes.map(({ name, enabled, description }, index) => (
                  <TicketStub key={name} name={name} role="ADMIN" muted={!enabled}>
                    {enabled ? (
                      <div className="grid min-w-0 flex-1 grid-cols-2 gap-3">
                        <EventField
                          stacked
                          type="number"
                          label="Price:"
                          icon={IconCurrencyPeso}
                          min={defaultTicketPrice}
                          step="1"
                          {...register(`ticketTypes.${index}.price`)}
                        />
                        <EventField
                          stacked
                          type="number"
                          label="Quantity:"
                          icon={IconTicket}
                          min={defaultTicketQuantity}
                          step="1"
                          {...register(`ticketTypes.${index}.availableQuantity`)}
                        />
                        <div className="col-span-2">
                          <EventField
                            stacked
                            label="Seating:"
                            note={`${countWords(description)} / ${seatingWords} words`}
                            icon={IconArmchair}
                            placeholder="Describe the seats, like Front row"
                            maxLength={40}
                            {...register(`ticketTypes.${index}.description`)}
                          />
                        </div>
                      </div>
                    ) : <p className="text-gray-300">Not on sale</p>}
                    <button
                      type="button"
                      title={`${enabled ? "Remove" : "Add"} ${name}`}
                      onClick={() => setValue(`ticketTypes.${index}.enabled`, !enabled, { shouldDirty: true })}
                      className={`${actionStyle} shrink-0 ${enabled ? "self-start bg-red-500 text-white px-3 @lg:self-center" : "bg-cyan-500 text-white"}`}
                    >
                      {enabled ? <IconTrash size={20} /> : <><IconPlus size={20} />ADD</>}
                    </button>
                  </TicketStub>
                ))}
                <div className="mt-auto flex justify-between gap-4 border-t-2 border-dashed border-zinc-600 pt-4">
                  <div>
                    <p className="text-sm text-gray-400">{id ? "Tickets Sold" : "No. Tickets"}</p>
                    <p className="text-2xl font-bold">{id ? `${sales.reduce((sum, { sold }) => sum + sold, 0)} of ${sales.reduce((sum, { total }) => sum + total, 0)}` : ticketCount(tickets).toLocaleString("en-US")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-400">{id ? "Earned" : "If everything sells"}</p>
                    <p className="text-2xl font-bold">
                      {toPeso(id ? tickets.reduce((sum, { name, price }) => sum + price * (findTicket(sales, name)?.sold ?? 0), 0) : totalPrice(tickets, "availableQuantity"), 0)}
                    </p>
                  </div>
                </div>
              </m.div>
              <m.div {...animated(segment(step === 3, side))} className={step === 3 ? "space-y-5" : "hidden"}>
                {id ? (
                  <>
                    <EventField
                      stacked
                      type="select"
                      label="Status:"
                      icon={IconArchive}
                      options={eventStatuses.filter(({ value }) => value === event?.status || (value === "ARCHIVED" && event?.status === "ACTIVE"))}
                      value={values.status}
                      onSelect={(value) => setValue("status", value, { shouldDirty: true })}
                    />
                    <p className={lockStyle}><IconLock size={18} className="shrink-0 text-yellow-500" />The Display Picture can't change after an event is added.</p>
                  </>
                ) : (
                  <>
                    <EventField
                      stacked
                      type="photo"
                      label="Display Picture:"
                      text="UPLOAD PHOTO"
                      hint="720 × 576 px works best. Other sizes are cropped to fit."
                      width={720}
                      height={576}
                      onPick={([picture]) => setImage(picture)}
                      onError={fail}
                    />
                    <div>
                      <p className="mb-1 text-sm">Check before adding:</p>
                      <ul className="space-y-3">
                        {[
                          `${values.title}, ${values.category}`,
                          `${toDate(card.dateTime, "long")} at ${toTime(card.showTime)} in ${values.location}, ${pictures.length} picture${pictures.length === 1 ? "" : "s"}`,
                          tickets.map(({ name, availableQuantity }) => `${availableQuantity} ${name}`).join(", ")
                        ].map((summary, i) => (
                          <li key={steps[i]} className="flex items-center gap-4 bg-zinc-800 rounded-xl outlined p-4">
                            <span className={`flex size-9 shrink-0 items-center justify-center text-white rounded-md ${ready[i] ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                              {ready[i] ? <IconCheck size={20} /> : <IconX size={20} />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-bold">{steps[i]}</p>
                              <p className="text-sm text-gray-300 wrap-break-word">{summary}</p>
                            </div>
                            <button type="button" onClick={() => setStep(i)} className={`${actionStyle} shrink-0 bg-yellow-500 text-white px-3 py-2 text-sm`}>
                              <IconPencil size={20} />
                              EDIT
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </m.div>
            </fieldset>
            <div className="flex flex-wrap gap-3 pt-6 sm:gap-6">
              {step > 0 && (
                <button type="button" onClick={() => setStep(step - 1)} className={`${buttonStyle} bg-gray-300 text-black`}>
                  BACK
                </button>
              )}
              {step < 3 && (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  disabled={!locked && !ready[step]}
                  className={`${buttonStyle} bg-cyan-500 text-white`}
                >
                  NEXT
                </button>
              )}
              {!locked && (id || step === 3) && (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  disabled={!loaded || !ready.every(Boolean)}
                  className={`${buttonStyle} bg-green-500 text-white ${id ? "max-sm:basis-full lg:max-xl:basis-full" : ""}`}
                >
                  {id ? "SAVE CHANGES" : "ADD EVENT"}
                </button>
              )}
            </div>
          </form>
        </Reveal>
      </Reveal>
      {id && event && <div className="mt-12"><Comments eventId={event.eventId} /></div>}
      <Popups>
        {picking && (
          <CalendarModal
            value={values.dateTime}
            time={values.showTime}
            days={id ? lockDays : 0}
            takenDates={takenDates}
            city={values.location}
            onPick={(date, time) => {
              setValue("dateTime", date, { shouldDirty: true });
              setValue("showTime", time, { shouldDirty: true });
              setPicking(false);
            }}
            onClose={() => setPicking(false)}
          />
        )}
        {confirming && (
          <ConfirmModal
            message={id ? "Save changes?" : "Add event?"}
            description={id ? "This will update the event with your changes." : "This will publish the event and notify the USERs."}
            confirmText={texter(id ? "SAVE" : "ADD", id ? "SAVING" : "ADDING")}
            loading={loading}
            onConfirm={handleSubmit(onSubmission)}
            onClose={() => setConfirming(false)}
          />
        )}
        {message && <ConfirmModal {...message} onClose={handleClose} />}
        {blocker.state === "blocked" && (
          <ConfirmModal
            message="Discard changes?"
            description="Your unsaved changes will be lost."
            confirmText="DISCARD"
            onConfirm={blocker.proceed}
            onClose={blocker.reset}
          />
        )}
      </Popups>
    </div>
  )
}