import { useState } from "react";
import * as m from "motion/react-m";
import { IconPhoto, IconEye, IconEyeOff } from "@tabler/icons-react";

import { notice, shake } from "../../animations/presses";
import { imageTypes, pickImages } from "../../utils/images";
import { inputStyle, pillStyle, iconStyle } from "../../utils/styles";
import { ticketBadges } from "../../data/statcheck";

import useAnimated from "../../hooks/useAnimated";

import DroppingDown from "../ui/DroppingDown";

const rowStyle = "flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-4";
const stackedStyle = "flex flex-col gap-1";

export default function EventField({ type = "text", label, note, icon: Icon, hint, error, children, options, all, onSelect, text, width, height, onPick, onError, loading, stacked, ...props }) {
  const [show, setShow] = useState(false);
  const animated = useAnimated("presses");
  const fieldStyle = props.readOnly ? pillStyle : inputStyle;
  const layoutStyle = stacked ? stackedStyle : rowStyle;
  const labelStyle = stacked ? "flex justify-between gap-3 text-sm" : "text-sm sm:w-28 sm:shrink-0";
  const indent = stacked ? "" : "sm:pl-32";

  if (type === "select") return (
    <div className={layoutStyle}>
      <p className={labelStyle}>{label}</p>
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
      {error && <m.p {...animated(notice)} className="text-red-500 text-sm mt-1 sm:pl-32">{error}</m.p>}
    </div>
  );

  if (type === "photo") return (
    <div>
      <div className={layoutStyle}>
        <p className={labelStyle}>{label}</p>
        <label className="flex w-full items-center justify-center gap-2 bg-gray-300 text-black font-bold rounded-md py-3 transition duration-200 sm:flex-1 has-enabled:cursor-pointer has-enabled:hover:brightness-50 has-disabled:cursor-not-allowed">
          {!loading && <IconPhoto size={20} />}
          {text}
          <input
            type="file"
            accept={imageTypes.join()}
            disabled={loading}
            onChange={(e) => pickImages(e, { width, height, onPick, onError })}
            className="hidden"
          />
        </label>
      </div>
      {hint && <p className={`text-sm text-gray-400 mt-1 ${indent}`}>{hint}</p>}
      {children}
    </div>
  );

  if (type === "textarea") return (
    <div>
      <label htmlFor={props.name} className="flex justify-between gap-3 text-sm">{label}{note && <span className="text-gray-400">{note}</span>}</label>
      <div className="relative mt-1">
        {Icon && <Icon size={18} className="absolute left-3 top-3 text-cyan-400" />}
        <textarea
          id={props.name}
          rows={5}
          className={`${fieldStyle} disabled:cursor-not-allowed ${Icon ? "pl-10" : ""}`}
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
      <div className={layoutStyle}>
        {label && <label htmlFor={props.name} className={labelStyle}>{label}{note && <span className="text-gray-400">{note}</span>}</label>}
        <m.div {...animated(shake(error))} className="relative w-full min-w-0 sm:flex-1">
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
        </m.div>
      </div>
      {hint && <p className={`text-sm text-gray-400 mt-1 ${indent}`}>{hint}</p>}
      {error && <m.p {...animated(notice)} className={`text-red-500 text-sm mt-1 ${indent}`}>{error}</m.p>}
    </div>
  );
}