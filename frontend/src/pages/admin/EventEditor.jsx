import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { useForm, useWatch } from "react-hook-form";
import { IconArrowLeft, IconPhoto, IconTrash, IconCategory, IconCalendar, IconClock, IconMapPin, IconFileText, IconTicket, IconCurrencyPeso, IconArchive } from "@tabler/icons-react";

import { useEvents } from "../../store/useEvents";

import { steps, categories, cities, defaultTicketPrice, defaultTicketQuantity, lockDays } from "../../data/details";
import { backLabels } from "../../data/navbox";
import { eventStatuses } from "../../data/statcheck";
import { emptyEventValues, eventFormValues, filled } from "../../utils/events";
import { selectedTickets, ticketCount, validTicketSetup } from "../../utils/tickets";
import { dateTaken, doorsOpenAt, startsWithin, toDate, toTime } from "../../utils/dates";
import { buttonStyle, segmentRow, segmentStyle, removeStyle, titleStyle } from "../../utils/styles";

import useEventDetails from "../../hooks/useEventDetails";
import useEventPictures from "../../hooks/useEventPictures";
import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useUnsaved from "../../hooks/useUnsaved";
import useVenueDates from "../../hooks/useVenueDates";

import Reveal from "../../components/ui/Reveal";
import PictureSlider from "../../components/events/PictureSlider";
import EventField from "../../components/events/EventField";
import CalendarModal from "../../components/ui/CalendarModal";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Comments from "../../components/comments/Comments";

export default function EventEditor() {
  const { slug: id } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const event = useEventDetails(id);
  const { createEvent, updateEvent } = useEvents();
  const { photo, pictures, changed, slide, setSlide, setImage, addPictures, removePicture } = useEventPictures(event);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const { register, handleSubmit, control, reset, setValue, formState: { isDirty } } = useForm({
    defaultValues: emptyEventValues
  });
  const values = useWatch({ control });
  const takenDates = useVenueDates(values.location, event?.eventId);

  const [step, setStep] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [picking, setPicking] = useState(false);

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
      <Reveal variant="lazy" ready={!id || Boolean(event)} className="flex flex-col lg:flex-row bg-zinc-900 overflow-hidden rounded-xl mt-8 lg:min-h-180">
        <div className="relative flex h-80 shrink-0 flex-col items-center justify-center bg-gray-100 text-gray-400 overflow-hidden sm:h-112 lg:h-auto lg:w-1/2">
          {pictures.length ? (
            <PictureSlider images={pictures.map(({ imageUrl }) => imageUrl)} index={slide} alt="Event" onChange={setSlide} />
          ) : (
            <div className="flex flex-col items-center">
              <IconPhoto size={112} />
              <p className="mt-6 font-bold">Nothing to see here yet!</p>
              <p className="text-sm">Start by uploading your first image</p>
            </div>
          )}
        </div>
        <Reveal variant="right" className="flex min-w-0 flex-1 flex-col p-5 sm:p-8">
          <div className={`${segmentRow} border-zinc-800 max-sm:text-xs`}>
            {steps.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(i)}
                disabled={!id || loading}
                className={`${segmentStyle} ${i === step ? "border-cyan-500 text-ink" : "border-transparent text-gray-500"}`}
              >
                {i + 1}. {label}
              </button>
            ))}
          </div>
          <form noValidate onSubmit={(e) => e.preventDefault()} className="mt-6 flex flex-1 flex-col">
            <fieldset disabled={locked} className="flex-1 min-w-0">
              <fieldset disabled={Boolean(id)} className={step === 0 ? "space-y-4" : "hidden"}>
                <EventField
                  label="Event Title:"
                  icon={IconFileText}
                  placeholder="Enter the event title"
                  readOnly={Boolean(id)}
                  {...register("title")}
                />
                <EventField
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
                  icon={IconFileText}
                  placeholder="Enter a short description of the event"
                  readOnly={Boolean(id)}
                  {...register("description")}
                />
              </fieldset>
              <div className={step === 1 ? "space-y-4" : "hidden"}>
                <EventField
                  type="photo"
                  label="Event Pictures:"
                  text={`ADD PHOTO (${pictures.length}/4)`}
                  hint="Up to 4 pictures, each cropped to 800 × 800 px."
                  limit={4}
                  count={pictures.length}
                  width={800}
                  height={800}
                  onPick={addPictures}
                  onError={fail}
                >
                  {pictures.length > 0 && (
                    <button type="button" onClick={removePicture} className={`${removeStyle} mt-2 sm:ml-32`}>
                      <IconTrash size={18} />
                      REMOVE PHOTO
                    </button>
                  )}
                </EventField>
                <fieldset disabled={scheduleLocked} className="space-y-4">
                  <EventField
                    type="select"
                    label="Location:"
                    icon={IconMapPin}
                    all="Select a location"
                    options={cities}
                    value={values.location}
                    onSelect={(value) => setValue("location", value, { shouldDirty: true })}
                  />
                  <EventField
                    type="calendar"
                    label="Date:"
                    icon={IconCalendar}
                    placeholder="Choose the date"
                    text={values.dateTime && toDate(`${values.dateTime}T00:00`)}
                    hint={scheduleLocked && `The location, date and show time are locked within ${lockDays} days of the event.`}
                    error={early ? id ? `The new date must be at least ${lockDays} days away!` : "Date cannot be earlier than now!" : taken ? "Location is unavailable on or beside that date!" : ""}
                    onSelect={() => setPicking(true)}
                  />
                  <EventField
                    type="calendar"
                    label="Show Time:"
                    icon={IconClock}
                    placeholder="Choose the show time"
                    text={values.showTime && toTime(`${values.dateTime}T${values.showTime}`)}
                    onSelect={() => setPicking(true)}
                  />
                </fieldset>
                <EventField
                  name="doorsOpen"
                  label="Doors Open:"
                  icon={IconClock}
                  hint="Doors open 2 hours before the show time."
                  value={values.showTime ? toTime(doorsOpenAt(values.dateTime, values.showTime)) : "—"}
                  readOnly
                />
              </div>
              <fieldset disabled={Boolean(id)} className={step === 2 ? "space-y-4" : "hidden"}>
                <div className="space-y-4">
                  {values.ticketTypes.map(({ name, enabled }, index) => (
                    <div key={name} className="space-y-3">
                      <EventField
                        type="toggle"
                        label={name}
                        enabled={enabled}
                        onToggle={() => setValue(`ticketTypes.${index}.enabled`, !enabled, { shouldDirty: true })}
                      />
                      <div className="space-y-3">
                        <EventField
                          type="number"
                          label="Price:"
                          icon={IconCurrencyPeso}
                          placeholder={`Must be at least ${defaultTicketPrice}`}
                          min={defaultTicketPrice}
                          step="1"
                          readOnly={Boolean(id)}
                          disabled={!enabled}
                          {...register(`ticketTypes.${index}.price`)}
                        />
                        <EventField
                          type="number"
                          label="Ticket Quantity:"
                          placeholder={`Must be at least ${defaultTicketQuantity}`}
                          min={defaultTicketQuantity}
                          step="1"
                          readOnly={Boolean(id)}
                          disabled={!enabled}
                          {...register(`ticketTypes.${index}.availableQuantity`)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-zinc-700" />
                <EventField
                  type="number"
                  name="totalTickets"
                  label="No. Tickets:"
                  icon={IconTicket}
                  value={ticketCount(tickets)}
                  readOnly
                />
              </fieldset>
              <div className={step === 3 ? "space-y-4" : "hidden"}>
                <EventField
                  type="photo"
                  label="Display Picture:"
                  text="UPLOAD PHOTO"
                  hint="Recommended: 720 × 576 px (5:4), other sizes are cropped to fit."
                  width={720}
                  height={576}
                  onPick={([picture]) => setImage(picture)}
                  onError={fail}
                >
                  {photo && <img src={photo} alt="Display Picture" className="aspect-5/4 h-40 mt-2 object-cover sm:ml-32 rounded-md" />}
                </EventField>
                {id && (
                  <EventField
                    type="select"
                    label="Status:"
                    icon={IconArchive}
                    options={eventStatuses.filter(({ value }) => value === event?.status || (value === "ARCHIVED" && event?.status === "ACTIVE"))}
                    value={values.status}
                    onSelect={(value) => setValue("status", value, { shouldDirty: true })}
                  />
                )}
              </div>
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
                  className={`${buttonStyle} bg-cyan-500`}
                >
                  NEXT
                </button>
              )}
              {!locked && (id || step === 3) && (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  disabled={!ready.every(Boolean)}
                  className={`${buttonStyle} bg-green-500 ${id ? "max-sm:basis-full" : ""}`}
                >
                  {id ? "SAVE CHANGES" : "ADD EVENT"}
                </button>
              )}
            </div>
          </form>
        </Reveal>
      </Reveal>
      {id && event && <div className="mt-12"><Comments eventId={event.eventId} /></div>}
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
          description={id ? "This will update the event with your changes." : "This will publish the event for users to see."}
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
    </div>
  )
}