import { useState } from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

import { iconStyle } from "../../utils/styles";

export default function AuthField({ type = "text", label, icon: Icon, error, className, ...props }) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label htmlFor={props.name} className="text-sm">{label}</label>
      <div className="relative mt-1">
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
      </div>
      <p className="min-h-5 text-sm text-red-500 mt-1">{error}</p>
    </div>
  )
}