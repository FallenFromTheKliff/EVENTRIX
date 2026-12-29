import { IconCircleCheck, IconCircleX } from "@tabler/icons-react";

import { buttonStyle } from "../../utils/styles";

export default function ConfirmModal({ type = "prompt", message, description, confirmText = "PROCEED", loading = false, disabled = false, children, onConfirm, onClose }) {
  return (
    <div
      onClick={loading ? undefined : onClose}
      className="fixed inset-0 z-200 flex items-center justify-center bg-black/80 backdrop-blur-lg px-6 transition-opacity duration-300 starting:opacity-0 light:bg-black/50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-dvh w-full max-w-135 flex-col items-center gap-7 bg-slate-900 text-ink overflow-y-auto rounded-xl p-6 shadow-2xl shadow-black transition duration-300 starting:scale-90 sm:p-10 light:shadow-black/30"
      >
        {type === "success" && <IconCircleCheck size={134} className="shrink-0 text-green-500" />}
        {type === "error" && <IconCircleX size={134} className="shrink-0 text-red-500" />}
        <div className={`w-full space-y-2 ${type === "prompt" ? "" : "text-center"}`}>
          <h2 className="text-3xl font-bold sm:text-4xl">{message}</h2>
          {type === "prompt" && <p className="text-base text-gray-400">{description}</p>}
        </div>
        {children && <div className="w-full">{children}</div>}
        {type === "prompt" ? (
          <div className="flex w-full gap-3">
            <button type="button" onClick={onClose} disabled={loading} className={`${buttonStyle} bg-gray-600 text-lg`}>
              NO
            </button>
            <button type="button" onClick={onConfirm} disabled={loading || disabled} className={`${buttonStyle} bg-cyan-500 text-lg whitespace-normal`}>
              {confirmText}
            </button>
          </div>
        ) : (
          <button type="button" onClick={onClose} className="w-full bg-cyan-500 text-lg font-bold rounded-md py-3 cursor-pointer transition duration-200 hover:brightness-50">
            CLOSE
          </button>
        )}
      </div>
    </div>
  )
}