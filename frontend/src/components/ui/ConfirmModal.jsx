import * as m from "motion/react-m";
import { IconCircleCheck, IconCircleX } from "@tabler/icons-react";

import { backdrop, modal } from "../../animations/popups";
import { pop } from "../../animations/presses";
import { buttonStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

export default function ConfirmModal({ type = "prompt", message, description, confirmText = "PROCEED", loading = false, disabled = false, children, onConfirm, onClose }) {
  const animated = useAnimated("popups");

  return (
    <m.div
      {...animated(backdrop)}
      onClick={loading ? undefined : onClose}
      className="fixed inset-0 z-200 flex items-center justify-center bg-black/80 px-6 light:bg-black/50"
    >
      <m.div
        {...animated(modal)}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-dvh w-full max-w-135 flex-col items-center gap-7 bg-slate-900 text-ink overflow-y-auto rounded-xl p-6 shadow-2xl shadow-black sm:p-10 light:shadow-black/30"
      >
        {type !== "prompt" && (
          <m.div {...animated(pop(2))} className="shrink-0">
            {type === "success" ? <IconCircleCheck size={134} className="text-green-500" /> : <IconCircleX size={134} className="text-red-500" />}
          </m.div>
        )}
        <div className={`w-full space-y-2 ${type === "prompt" ? "" : "text-center"}`}>
          <h2 className="text-3xl font-bold sm:text-4xl">{message}</h2>
          {type === "prompt" && <p className="text-base text-gray-400">{description}</p>}
        </div>
        {children && <div className="w-full">{children}</div>}
        {type === "prompt" ? (
          <div className="flex w-full gap-3">
            <button type="button" onClick={onClose} disabled={loading} className={`${buttonStyle} bg-gray-600 text-white text-lg`}>
              NO
            </button>
            <button type="button" onClick={onConfirm} disabled={loading || disabled} className={`${buttonStyle} bg-cyan-500 text-white text-lg whitespace-normal`}>
              {confirmText}
            </button>
          </div>
        ) : (
          <button type="button" onClick={onClose} className="w-full bg-cyan-500 text-white text-lg font-bold rounded-md py-3 cursor-pointer transition duration-200 hover:brightness-50">
            CLOSE
          </button>
        )}
      </m.div>
    </m.div>
  )
}