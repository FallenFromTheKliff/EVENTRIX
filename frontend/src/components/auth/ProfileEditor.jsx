import { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import * as m from "motion/react-m";
import { IconArrowLeft, IconCake, IconCalendarPlus, IconFileText, IconLock, IconMail, IconMapPin, IconPhone, IconTrash, IconUser } from "@tabler/icons-react";

import { useAuth } from "../../store/useAuth";

import { segment as moveSegment } from "../../animations/transitions";
import { genders, cities, phonePattern, profileSegments } from "../../data/details";
import { buttonStyle, removeStyle, titleStyle } from "../../utils/styles";
import { today, toDate } from "../../utils/dates";

import useAnimated from "../../hooks/useAnimated";
import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";
import useSide from "../../hooks/useSide";
import useUnsaved from "../../hooks/useUnsaved";

import Reveal from "../ui/Reveal";
import EventField from "../events/EventField";
import CalendarModal from "../ui/CalendarModal";
import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";
import Segments from "../ui/Segments";
import Toggle from "../ui/Toggle";
import LogoutPrompt from "./LogoutPrompt";

import Placeholder from "../../assets/images/EVENTRIX-Placeholder.webp";

const colors = { USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };
const lines = { USER: "border-zinc-900", ADMIN: "border-zinc-800" };
const genderStyle = "flex flex-1 items-center justify-center rounded-md py-3 transition duration-200 enabled:cursor-pointer enabled:hover:brightness-50";

const toFormValues = (profile) => ({
  name: profile.name,
  phoneNumber: profile.phoneNumber ?? "",
  profileImageUrl: profile.profileImageUrl ?? "",
  gender: profile.gender ?? "",
  city: profile.city ?? "",
  birthday: profile.birthday ?? "",
  about: profile.about ?? "",
  privateProfile: profile.privateProfile,
  currentPassword: "",
  newPassword: "",
  confirmPassword: ""
});

export default function ProfileEditor({ onExit }) {
  const { user, profile, updateProfile } = useAuth();
  const { loading, runner, texter } = useLoadingText();
  const photoUpload = useLoadingText(2000);
  const { message, succeed, fail, closeMessage } = useMessage();
  const { register, handleSubmit, control, reset, setValue, formState: { isDirty, errors } } = useForm({
    defaultValues: toFormValues(profile)
  });
  const values = useWatch({ control });

  const segments = profileSegments.filter((label) => user.role === "USER" || label !== "Additional Details");
  const [segment, setSegment] = useState(profileSegments[0]);
  const [confirming, setConfirming] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [picking, setPicking] = useState(false);
  const [changed, setChanged] = useState(false);

  const side = useSide(segments.indexOf(segment));
  const animated = useAnimated("transitions");
  const slide = (label) => moveSegment(segment === label, side);

  const unsaved = isDirty && message?.type !== "success";
  const blocker = useUnsaved(unsaved);

  useEffect(() => {
    reset(toFormValues(profile));
  }, [profile, reset]);

  const handleBack = () => unsaved ? setDiscarding(true) : onExit();
  const handleDiscard = () => {
    reset();
    setDiscarding(false);
    onExit();
  };
  const handleClose = () => {
    closeMessage();
    if (message?.type === "success" && user.role === "USER") onExit();
  };
  const handleStay = () => {
    setChanged(false);
    if (user.role === "USER") onExit();
  };
  const handleInvalid = (invalid) => setSegment(invalid.name || invalid.phoneNumber ? "Introduction" : "Security");

  const onSubmission = (data) => runner(async () => {
    try {
      await updateProfile({
        ...data,
        confirmPassword: undefined,
        currentPassword: data.currentPassword || undefined,
        newPassword: data.newPassword || undefined
      });
      if (data.newPassword) setChanged(true);
      else succeed("Profile updated!");
    } catch (error) {
      fail("Failed to save changes!", error);
    } finally {
      setConfirming(false);
    }
  });

  return (
    <>
      <section>
        <div className="flex border-b-4 border-zinc-900">
          <h2 className={`flex flex-wrap items-center gap-x-3 ${titleStyle}`}>
            {user.role === "USER" ? (
              <>
                <button
                  onClick={handleBack}
                  disabled={loading}
                  className="flex items-center gap-3 transition duration-200 enabled:cursor-pointer enabled:hover:brightness-50"
                >
                  <IconArrowLeft size={32} />
                  <Reveal variant="type">My Profile</Reveal>
                </button>
                <span>/ <Reveal variant="type">Account Details</Reveal></span>
              </>
            ) : <Reveal variant="type">My Profile</Reveal>}
          </h2>
        </div>
      </section>
      <Reveal className={`flex flex-col lg:flex-row ${colors[user.role]} min-h-180 overflow-hidden rounded-xl outlined mt-8`}>
        <div className="flex shrink-0 items-center justify-center bg-linear-to-b from-cyan-500 to-blue-950 p-5 sm:p-8 lg:w-2/5 light:to-blue-600">
          <div className={`flex w-full max-w-88 flex-col items-center gap-4 ${colors[user.role]} text-center rounded-xl outlined px-8 pt-5 pb-6 lg:gap-5 lg:pb-8`}>
            <span className="h-3 w-20 bg-cyan-500 rounded-full" />
            <img src={values.profileImageUrl || Placeholder} alt="Profile Picture" className="size-36 rounded-full object-cover lg:size-64" />
            <div>
              <p className="text-2xl font-bold wrap-anywhere lg:text-3xl">{values.name || profile.name}</p>
              <p className="mt-1 text-gray-300">Since {toDate(profile.createdAt, "long")}</p>
            </div>
            <p className="w-full border-t-2 border-dashed border-zinc-600 pt-4 text-xl font-bold text-cyan-400 lg:pt-5">{user.role}</p>
          </div>
        </div>
        <Reveal variant="right" className="flex min-w-0 flex-1 flex-col p-5 sm:p-8">
          <Segments
            labels={segments}
            active={segments.indexOf(segment)}
            disabled={loading}
            className={`${lines[user.role]} ${user.role === "USER" ? "max-sm:text-xs" : ""}`}
            onPick={(i) => setSegment(segments[i])}
          />
          <form onSubmit={handleSubmit(() => setConfirming(true), handleInvalid)} noValidate className="mt-6 flex flex-1 flex-col">
            <fieldset disabled={loading} className="flex flex-1 min-w-0 flex-col">
              <div className="flex-1">
                <m.div {...animated(slide("Introduction"))} className={segment === "Introduction" ? "space-y-4" : "hidden"}>
                  <EventField
                    label="Full Name:"
                    icon={IconUser}
                    placeholder="Enter your full name"
                    error={errors.name?.message}
                    {...register("name", { required: "Name is required!" })}
                  />
                  <EventField
                    type="email"
                    name="email"
                    label="Email:"
                    icon={IconMail}
                    hint="You can change your email in Settings."
                    value={profile.email}
                    readOnly
                  />
                  <EventField
                    label="Contact No.:"
                    icon={IconPhone}
                    placeholder="Must be 11 digits"
                    maxLength={11}
                    error={errors.phoneNumber?.message}
                    {...register("phoneNumber", {
                      required: user.role === "USER" && "Phone number is required!",
                      pattern: { value: phonePattern, message: "Phone number must be 11 digits!" },
                      onChange: (e) => { e.target.value = e.target.value.replace(/\D/g, ""); }
                    })}
                  />
                  <EventField
                    name="createdAt"
                    label="Account Created:"
                    icon={IconCalendarPlus}
                    value={toDate(profile.createdAt, "long")}
                    readOnly
                  />
                </m.div>
                <m.div {...animated(slide("Aesthetics"))} className={segment === "Aesthetics" ? "space-y-4" : "hidden"}>
                  <EventField
                    type="photo"
                    label="Profile Picture:"
                    text={photoUpload.texter("UPLOAD PHOTO", "UPLOADING...")}
                    loading={photoUpload.loading}
                    hint="Recommended: 400 × 400 px, other sizes are cropped to fit."
                    width={400}
                    height={400}
                    onPick={([picture]) => photoUpload.runner(async () => setValue("profileImageUrl", picture, { shouldDirty: true }))}
                    onError={fail}
                  >
                    {values.profileImageUrl && (
                      <button
                        type="button"
                        onClick={() => setValue("profileImageUrl", "", { shouldDirty: true })}
                        disabled={photoUpload.loading}
                        className={`${removeStyle} mt-2 sm:ml-32`}
                      >
                        <IconTrash size={18} />
                        REMOVE PHOTO
                      </button>
                    )}
                  </EventField>
                </m.div>
                {user.role === "USER" && (
                  <m.div {...animated(slide("Additional Details"))} className={segment === "Additional Details" ? "space-y-4" : "hidden"}>
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                      <p className="text-sm sm:w-28 sm:shrink-0">Gender:</p>
                      <div className="flex flex-1 gap-3">
                        {genders.map(({ value, label, icon: Icon }) => (
                          <button
                            key={value}
                            type="button"
                            title={label}
                            onClick={() => setValue("gender", value, { shouldDirty: true })}
                            className={`${genderStyle} ${values.gender === value ? "bg-cyan-500 text-white" : "bg-white/15 text-gray-300 light:bg-zinc-700"}`}
                          >
                            <Icon size={24} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <EventField
                      type="calendar"
                      label="Birthday:"
                      icon={IconCake}
                      placeholder="Choose your birthday"
                      text={values.birthday && toDate(`${values.birthday}T00:00`, "long")}
                      onSelect={() => setPicking(true)}
                    />
                    <EventField
                      type="select"
                      label="Location:"
                      icon={IconMapPin}
                      all="No city"
                      options={cities}
                      value={values.city}
                      onSelect={(value) => setValue("city", value, { shouldDirty: true })}
                    />
                    <EventField
                      type="textarea"
                      label="About Me:"
                      icon={IconFileText}
                      placeholder="Tell us a little about yourself"
                      {...register("about")}
                    />
                  </m.div>
                )}
                <m.div {...animated(slide("Security"))} className={segment === "Security" ? "space-y-4" : "hidden"}>
                  {user.role === "USER" && (
                    <>
                      <div>
                        <div className="flex items-center gap-4">
                          <p className="text-sm sm:w-28 sm:shrink-0">Privacy:</p>
                          <Toggle on={values.privateProfile} label="Privacy" onToggle={() => setValue("privateProfile", !values.privateProfile, { shouldDirty: true })} />
                        </div>
                        <p className="text-sm text-gray-400 mt-1 sm:pl-32">Hides your email, contact number, location, statistics and favorite events from public view.</p>
                      </div>
                      <div className="border-t border-zinc-700" />
                    </>
                  )}
                  <EventField
                    type="password"
                    label="Current Password:"
                    icon={IconLock}
                    autoComplete="current-password"
                    placeholder="Enter your current password"
                    error={errors.currentPassword?.message}
                    {...register("currentPassword", { required: Boolean(values.newPassword) && "Current password is required!" })}
                  />
                  <EventField
                    type="password"
                    label="New Password:"
                    icon={IconLock}
                    autoComplete="new-password"
                    placeholder="Must have at least 8 characters"
                    hint="Leave blank to keep your current password."
                    error={errors.newPassword?.message}
                    {...register("newPassword", { minLength: { value: 8, message: "Password must be at least 8 characters!" } })}
                  />
                  <EventField
                    type="password"
                    label="Confirm New Password:"
                    icon={IconLock}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    error={errors.confirmPassword?.message}
                    {...register("confirmPassword", { validate: (value) => value === values.newPassword || "Passwords do not match!" })}
                  />
                </m.div>
              </div>
              <div className="flex pt-6">
                <button type="submit" disabled={!isDirty} className={`${buttonStyle} bg-green-500 text-white`}>
                  {texter("SAVE CHANGES", "SAVING")}
                </button>
              </div>
            </fieldset>
          </form>
        </Reveal>
      </Reveal>
      <Popups>
        {picking && (
          <CalendarModal
            value={values.birthday}
            max={today()}
            onPick={(date) => {
              setValue("birthday", date, { shouldDirty: true });
              setPicking(false);
            }}
            onClose={() => setPicking(false)}
          />
        )}
        {message && <ConfirmModal {...message} onClose={handleClose} />}
        {changed && <LogoutPrompt onClose={handleStay} />}
        {confirming && (
          <ConfirmModal
            message="Save changes?"
            description="This will update your profile with your changes."
            confirmText={texter("SAVE", "SAVING")}
            loading={loading}
            onConfirm={handleSubmit(onSubmission)}
            onClose={() => setConfirming(false)}
          />
        )}
        {(discarding || blocker.state === "blocked") && (
          <ConfirmModal
            message="Discard changes?"
            description="Your unsaved changes will be lost."
            confirmText="DISCARD"
            onConfirm={discarding ? handleDiscard : blocker.proceed}
            onClose={discarding ? () => setDiscarding(false) : blocker.reset}
          />
        )}
      </Popups>
    </>
  )
}