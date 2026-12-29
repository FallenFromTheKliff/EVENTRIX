import { useState } from "react";
import * as m from "motion/react-m";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

import { notice, shake } from "../../animations/presses";
import { iconStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

export default function AuthField({ type = "text", label, icon: Icon, error, className, ...props }) {
  const [show, setShow] = useState(false);
  const animated = useAnimated("presses");

  return (
    <div>
      <label htmlFor={props.name} className="text-sm">{label}</label>
      <m.div {...animated(shake(error))} className="relative mt-1">
        <Icon size={20} className={iconStyle} />
        <input
          id={props.name}
          type={type === "password" && show ? "text" : type}
          className={`${className} pl-10 ${type === "password" ? "pr-10" : ""}`}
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
      <div className="min-h-5 text-sm text-red-500 mt-1">{error && <m.p {...animated(notice)}>{error}</m.p>}</div>
    </div>
  )
}