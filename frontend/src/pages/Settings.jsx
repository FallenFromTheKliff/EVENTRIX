import { useState } from "react";
import { IconBell, IconSparkles, IconPlayerPause, IconPlayerPlay, IconDeviceDesktop, IconLock, IconMail, IconMoon, IconPalette, IconSun, IconTrash, IconUserX } from "@tabler/icons-react";

import { useAnimations } from "../store/useAnimations";
import { useAuth } from "../store/useAuth";
import { useTheme } from "../store/useTheme";

import { emailPattern } from "../data/details";
import { actionStyle, titleStyle } from "../utils/styles";

import useLoadingText from "../hooks/useLoadingText";
import useMessage from "../hooks/useMessage";

import LogoutPrompt from "../components/auth/LogoutPrompt";
import SettingsForm from "../components/auth/SettingsForm";
import EventField from "../components/events/EventField";
import ConfirmModal from "../components/ui/ConfirmModal";
import Popups from "../components/ui/Popups";
import Reveal from "../components/ui/Reveal";
import Toggle from "../components/ui/Toggle";

const colors = { USER: "bg-zinc-800", ADMIN: "bg-zinc-900" };
const inner = { USER: "bg-zinc-700", ADMIN: "bg-zinc-800" };
const rowStyle = "grid gap-6 p-5 sm:p-8 xl:grid-cols-[20rem_minmax(0,1fr)] xl:gap-12";
const themes = [
  { value: "dark", label: "Dark", icon: IconMoon, page: "bg-[#3f3f46]", side: "bg-[#18181b]", card: "bg-[#27272a]" },
  { value: "light", label: "Light", icon: IconSun, page: "bg-[#e5e7eb]", side: "bg-white", card: "bg-white" },
  { value: "system", label: "System", icon: IconDeviceDesktop, page: "bg-linear-to-r from-[#3f3f46] from-50% to-[#e5e7eb] to-50%", side: "bg-[#18181b]", card: "bg-gray-400" }
];
const alerts = [
  { name: "openingReminders", label: "Events close to opening", text: "A reminder one day before an event you have booked" },
  { name: "newEventAlerts", label: "New events", text: "When an ADMIN adds an event" }
];
const motions = [
  { name: "entrances", label: "Entrances", text: "Pages, cards and charts appearing, leaving or being sorted" },
  { name: "texts", label: "Text", text: "Titles scrambling and numbers rolling" },
  { name: "popups", label: "Pop-ups and Menus", text: "Pop-ups, menus, Notifications and the Receipt" },
  { name: "transitions", label: "Transitions", text: "Posters moving into their event, segments sliding and the calendar zooming" },
  { name: "presses", label: "Hover and Press", text: "Buttons, cards, stars and fields reacting to you, tickets flying into the cart" }
];
const passwordField = { type: "password", icon: IconLock, autoComplete: "current-password", placeholder: "Enter your current password" };

export default function Settings() {
  const { user, profile, updateProfile, updateEmail, deleteAccount } = useAuth();
  const { theme, changeTheme } = useTheme();
  const { toggleAnimation, toggleAll, ...animations } = useAnimations();
  const moving = motions.some(({ name }) => animations[name]);
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const [deleting, setDeleting] = useState(false);
  const [changed, setChanged] = useState(false);
  const [password, setPassword] = useState("");

  const handleAlerts = (name) => updateProfile({ [name]: !profile[name] }).catch((error) => fail("Failed to save your choice!", error));
  const handleDelete = () => runner(async () => {
    try {
      await deleteAccount(password);
    } catch (error) {
      fail("Failed to delete your account!", error);
      setDeleting(false);
    }
  });

  return (
    <div>
      <title>Settings | EVENTRIX</title>
      <div className="flex border-b-4 border-zinc-900">
        <h2 className={titleStyle}>
          <Reveal variant="type">Settings</Reveal>
        </h2>
      </div>
      <Reveal className={`mt-8 divide-y divide-zinc-700 ${colors[user.role]} overflow-hidden rounded-xl outlined`}>
        <section className={rowStyle}>
          <div>
            <h3 className="flex items-center gap-3 text-xl font-bold"><IconPalette size={24} className="text-cyan-400" />Theme</h3>
            <p className="mt-2 text-sm text-gray-300">Saved on this device only.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {themes.map(({ value, label, icon: Icon, page, side, card }) => (
              <button
                key={value}
                type="button"
                onClick={() => changeTheme(value)}
                className={`flex items-center gap-4 ${inner[user.role]} rounded-xl p-4 text-left cursor-pointer transition duration-200 hover:brightness-75 sm:flex-col sm:items-stretch ${theme === value ? "ring-4 ring-cyan-500" : user.role === "ADMIN" ? "outlined" : ""}`}
              >
                <span className={`flex h-18 w-32 shrink-0 ${page} overflow-hidden rounded-md sm:h-28 sm:w-full`}>
                  <span className={`w-1/4 ${side}`} />
                  <span className="flex flex-1 flex-col gap-2 p-2 sm:p-3">
                    <span className="h-2 w-1/2 bg-cyan-500 rounded-full" />
                    <span className="flex flex-1 gap-2">
                      <span className={`flex-1 rounded-sm ${card}`} />
                      <span className={`flex-1 rounded-sm ${card}`} />
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-2 text-lg font-bold"><Icon size={20} />{label}</span>
              </button>
            ))}
          </div>
        </section>
        <section className={rowStyle}>
          <div>
            <h3 className="flex items-center gap-3 text-xl font-bold"><IconSparkles size={24} className="text-cyan-400" />Animations</h3>
            <p className="mt-2 text-sm text-gray-300">Saved on this device only.</p>
          </div>
          <div className="flex flex-col gap-6">
            <button type="button" onClick={toggleAll} className={`${actionStyle} w-full text-lg ${moving ? "bg-red-500 text-white" : "bg-green-500 text-white"}`}>
              {moving ? <IconPlayerPause size={24} /> : <IconPlayerPlay size={24} />}
              {moving ? "TURN OFF ALL ANIMATIONS" : "TURN ON ALL ANIMATIONS"}
            </button>
            <div className="divide-y divide-zinc-700">
              {motions.map(({ name, label, text }) => (
                <div key={name} className="flex items-center justify-between gap-6 py-5 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-lg font-bold">{label}</p>
                    <p className="text-sm text-gray-300">{text}</p>
                  </div>
                  <Toggle on={animations[name]} label={label} onToggle={() => toggleAnimation(name)} />
                </div>
              ))}
            </div>
          </div>
        </section>
        {user.role === "USER" && profile && (
          <section className={rowStyle}>
            <div>
              <h3 className="flex items-center gap-3 text-xl font-bold"><IconBell size={24} className="text-cyan-400" />Notifications</h3>
              <p className="mt-2 text-sm text-gray-300">Refunds, event changes and ADMIN decisions always reach you.</p>
            </div>
            <div className="divide-y divide-zinc-700">
              {alerts.map(({ name, label, text }) => (
                <div key={name} className="flex items-center justify-between gap-6 py-5 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-lg font-bold">{label}</p>
                    <p className="text-sm text-gray-300">{text}</p>
                  </div>
                  <Toggle on={profile[name]} label={label} onToggle={() => handleAlerts(name)} />
                </div>
              ))}
            </div>
          </section>
        )}
        <section className={rowStyle}>
          <div>
            <h3 className="flex items-center gap-3 text-xl font-bold"><IconMail size={24} className="text-cyan-400" />Email</h3>
            <p className="mt-2 text-sm text-gray-300">You sign in with this, so you will be asked to log in again.</p>
          </div>
          <SettingsForm
            fields={[
              {
                name: "email",
                type: "email",
                label: "New Email:",
                icon: IconMail,
                placeholder: "Enter your new email",
                rules: { required: "Email is required!", pattern: { value: emailPattern, message: "Enter a valid email address!" } }
              },
              { ...passwordField, name: "password", label: "Password:", rules: { required: "Password is required!" } }
            ]}
            text="CHANGE EMAIL"
            busy="CHANGING"
            failure="Failed to change your email!"
            onSave={updateEmail}
          >
            <EventField name="currentEmail" label="Current Email:" icon={IconMail} value={user.email} readOnly />
          </SettingsForm>
        </section>
        <section className={rowStyle}>
          <div>
            <h3 className="flex items-center gap-3 text-xl font-bold"><IconLock size={24} className="text-cyan-400" />Password</h3>
            <p className="mt-2 text-sm text-gray-300">Your current password is needed to set a new one.</p>
          </div>
          <SettingsForm
            fields={[
              { ...passwordField, name: "currentPassword", label: "Current Password:", rules: { required: "Current password is required!" } },
              {
                ...passwordField,
                name: "newPassword",
                label: "New Password:",
                autoComplete: "new-password",
                placeholder: "Must have at least 8 characters",
                rules: { required: "New password is required!", minLength: { value: 8, message: "Password must be at least 8 characters!" } }
              },
              {
                ...passwordField,
                name: "confirmPassword",
                label: "Confirm New Password:",
                autoComplete: "new-password",
                placeholder: "Re-enter your new password",
                matches: "newPassword"
              }
            ]}
            text="CHANGE PASSWORD"
            busy="CHANGING"
            failure="Failed to change your password!"
            onSave={async ({ currentPassword, newPassword }) => {
              await updateProfile({ currentPassword, newPassword });
              setChanged(true);
            }}
          />
        </section>
        {user.role === "USER" && (
          <section className={rowStyle}>
            <div>
              <h3 className="flex items-center gap-3 text-xl font-bold"><IconUserX size={24} className="text-red-500" />Delete Account</h3>
              <p className="mt-2 text-sm text-gray-300">This cannot be undone.</p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-gray-300">Your personal details are erased. Past bookings, Reviews and comments stay as "Deleted USER". Finish or cancel your upcoming bookings first.</p>
              <button type="button" onClick={() => setDeleting(true)} className={`${actionStyle} shrink-0 bg-red-500 text-white`}>
                <IconTrash size={20} />
                DELETE ACCOUNT
              </button>
            </div>
          </section>
        )}
      </Reveal>
      <Popups>
        {changed && <LogoutPrompt onClose={() => setChanged(false)} />}
        {deleting && (
          <ConfirmModal
            message="Delete your account?"
            description="Enter your password to confirm. This cannot be undone."
            confirmText={texter("DELETE", "DELETING")}
            loading={loading}
            disabled={!password}
            onConfirm={handleDelete}
            onClose={() => setDeleting(false)}
          >
            <EventField
              {...passwordField}
              name="deletePassword"
              label="Password:"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </ConfirmModal>
        )}
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  )
}