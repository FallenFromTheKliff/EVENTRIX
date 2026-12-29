import { useState } from "react";
import { IconPhoto, IconCheck, IconPlus, IconEye, IconEyeOff } from "@tabler/icons-react";

import { imageTypes, resizeImage } from "../../utils/images";
import { inputStyle, pillStyle, iconStyle } from "../../utils/styles";
import { ticketBadges } from "../../data/statcheck";

import DroppingDown from "../ui/DroppingDown";

const rowStyle = "flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-4";
const ticketButtonStyle = "relative w-44 flex items-center gap-2 rounded-md px-3 py-3 text-base font-bold transition duration-200 enabled:cursor-pointer enabled:hover:brightness-50 disabled:cursor-not-allowed";

export default function EventField({ type = "text", label, icon: Icon, hint, error, children, options, all, onSelect, text, limit = 1, count = 0, width, height, onPick, onError, loading, enabled, onToggle, ...props }) {
  const [show, setShow] = useState(false);
  const fieldStyle = props.readOnly ? pillStyle : inputStyle;

  if (type === "toggle") {
    const { color, icon: TicketIcon } = ticketBadges[label];
    return (
      <button
        type="button"
        onClick={onToggle}
        className={`${ticketButtonStyle} ${enabled ? color : "bg-zinc-700 text-gray-400"}`}
      >
        <TicketIcon size={22} />
        {label}
        {enabled ? <IconCheck size={20} className="absolute right-3" /> : <IconPlus size={20} className="absolute right-3" />}
      </button>
    );
  }

  if (type === "select") return (
    <div className={rowStyle}>
      <p className="text-sm sm:w-28 sm:shrink-0">{label}</p>
      <div className="relative w-full min-w-0 sm:flex-1">
        <DroppingDown
          value={props.value}
          options={options}
          all={all}
          icon={<Icon size={18} className="text-cyan-400" />}
          className={inputStyle}
          onChange={onSelect}
        />
      </div>
    </div>
  );

  if (type === "calendar") return (
    <div>
      <div className={rowStyle}>
        <p className="text-sm sm:w-28 sm:shrink-0">{label}</p>
        <button
          type="button"
          onClick={onSelect}
          className={`relative ${inputStyle} pl-10 text-left enabled:cursor-pointer disabled:cursor-not-allowed sm:flex-1`}
        >
          <Icon size={18} className={iconStyle} />
          <span className={text ? "" : "text-gray-400"}>{text || props.placeholder}</span>
        </button>
      </div>
      {hint && <p className="text-sm text-gray-400 mt-1 sm:pl-32">{hint}</p>}
      {error && <p className="text-red-500 text-sm mt-1 sm:pl-32">{error}</p>}
    </div>
  );

  if (type === "photo") {
    const handleFiles = async (e) => {
      const files = [...e.target.files].slice(0, limit - count);
      e.target.value = "";
      if (!files.length) return;
      if (files.some((file) => !imageTypes.includes(file.type))) {
        onError("Only PNG, JPG, and WEBP images are allowed!");
        return;
      }
      try {
        onPick(await Promise.all(files.map((file) => resizeImage(file, width, height))));
      } catch {
        onError("Unable to read that image!");
      }
    };

    return (
      <div>
        <div className={rowStyle}>
          <p className="text-sm sm:w-28 sm:shrink-0">{label}</p>
          <label className="flex w-full items-center justify-center gap-2 bg-gray-300 text-black font-bold rounded-md py-3 transition duration-200 sm:flex-1 has-enabled:cursor-pointer has-enabled:hover:brightness-50 has-disabled:cursor-not-allowed">
            {!loading && <IconPhoto size={20} />}
            {text}
            <input
              type="file"
              multiple={limit > 1}
              accept={imageTypes.join()}
              disabled={count >= limit || loading}
              onChange={handleFiles}
              className="hidden"
            />
          </label>
        </div>
        {hint && <p className="text-sm text-gray-400 mt-1 sm:pl-32">{hint}</p>}
        {children}
      </div>
    );
  }

  if (type === "textarea") return (
    <div>
      <label htmlFor={props.name} className="text-sm">{label}</label>
      <div className="relative mt-1">
        <Icon size={18} className="absolute left-3 top-3 text-cyan-400" />
        <textarea
          id={props.name}
          rows={5}
          className={`${fieldStyle} pl-10 disabled:cursor-not-allowed`}
          {...props}
        />
      </div>
    </div>
  );

  if (type === "ticket") {
    const { color, icon: TicketIcon } = ticketBadges[label];
    return (
      <div className={rowStyle}>
        <p className={`flex w-28 shrink-0 items-center justify-center gap-1.5 rounded-md ${color} py-1 text-sm font-bold`}>
          <TicketIcon size={16} />
          {label}
        </p>
        <div className="relative w-full sm:flex-1">
          <input id={props.name} className={pillStyle} readOnly {...props} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={rowStyle}>
        {label && <label htmlFor={props.name} className="text-sm sm:w-28 sm:shrink-0">{label}</label>}
        <div className="relative w-full min-w-0 sm:flex-1">
          {Icon && <Icon size={18} className={iconStyle} />}
          <input
            id={props.name}
            type={type === "password" && show ? "text" : type}
            className={`${fieldStyle} disabled:cursor-not-allowed ${Icon ? "pl-10" : ""} ${type === "password" ? "pr-10" : ""}`}
            {...props}
          />
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-300 cursor-pointer transition-colors duration-200 hover:text-ink"
            >
              {show ? <IconEyeOff size={20} /> : <IconEye size={20} />}
            </button>
          )}
        </div>
      </div>
      {hint && <p className="text-sm text-gray-400 mt-1 sm:pl-32">{hint}</p>}
      {error && <p className="text-red-500 text-sm mt-1 sm:pl-32">{error}</p>}
    </div>
  );
}