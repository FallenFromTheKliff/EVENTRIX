import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import * as m from "motion/react-m";
import { IconPrinter } from "@tabler/icons-react";

import { useTransactions } from "../../store/useTransactions";

import { backdrop, print } from "../../animations/popups";
import { hideReference, paymentMethods } from "../../data/payment";
import { toDate, toTime } from "../../utils/dates";
import { toPeso } from "../../utils/tickets";
import { buttonStyle } from "../../utils/styles";

import useAnimated from "../../hooks/useAnimated";

import ConfirmModal from "../ui/ConfirmModal";
import Logo from "../ui/Logo";

const sectionStyle = "border-t-2 border-dashed border-gray-300 pt-5";

export default function Receipt({ bookingId, onClose }) {
  const getReceipt = useTransactions((state) => state.getReceipt);
  const [receipt, setReceipt] = useState(null);
  const [failed, setFailed] = useState(false);
  const animated = useAnimated("popups");

  useEffect(() => {
    getReceipt(bookingId).then(setReceipt).catch(() => setFailed(true));
  }, [bookingId, getReceipt]);

  if (failed) return <ConfirmModal type="error" message="Failed to load the receipt!" onClose={onClose} />;
  if (!receipt) return null;

  const rows = (items) => (
    <dl className={`space-y-2 text-sm ${sectionStyle}`}>
      {items.map(([label, value]) => (
        <div key={label} className="flex items-end gap-2">
          <dt className="shrink-0 text-gray-600">{label}</dt>
          <span className="mb-1 min-w-4 flex-1 border-b-2 border-dotted border-gray-300" />
          <dd className="text-right font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );

  return createPortal(
    <m.div
      {...animated(backdrop)}
      onClick={onClose}
      className="receipt fixed inset-0 z-200 flex bg-black/80 font-word overflow-y-auto p-5 print:static print:bg-transparent print:p-0 light:bg-black/50"
    >
      <div onClick={(e) => e.stopPropagation()} className="m-auto flex w-full max-w-100 flex-col gap-5 print:m-0 print:mx-auto">
        <m.div {...animated(print)} className="flex flex-col gap-5 bg-white text-gray-900 torn rounded-t-md px-6 pt-8 pb-9 sm:px-7">
          <div className="flex flex-col items-center gap-2">
            <Logo neon className="h-8" />
            <p className="text-sm text-gray-600">Booking Receipt</p>
          </div>
          <div className={`text-center ${sectionStyle}`}>
            <p className="text-sm text-gray-600">Total Paid</p>
            <p className="text-5xl font-bold">{toPeso(receipt.totalAmount)}</p>
          </div>
          {rows([
            ["Receipt No.", receipt.receiptId],
            ["Paid on", `${toDate(receipt.createdAt, "medium")}, ${toTime(receipt.createdAt)}`],
            ["Paid by", receipt.userName],
            ["Method", receipt.paymentMethod],
            [paymentMethods.find(({ label }) => label === receipt.paymentMethod)?.field.replace(":", "") ?? "Account", hideReference(receipt.referenceNumber) ?? "Removed"]
          ])}
          {receipt.items.map(({ bookingReference, eventTitle, eventDateTime, eventLocation, ticketName, quantity, unitPrice, subtotal }) => (
            <div key={bookingReference} className="space-y-5">
              {rows([
                ["Event", eventTitle],
                ["Date", toDate(eventDateTime, "long")],
                ["Venue", eventLocation],
                [`${ticketName} × ${quantity}`, `${toPeso(unitPrice)} each`],
                ["Total", toPeso(subtotal)]
              ])}
              <div className={`text-center ${sectionStyle}`}>
                <p className="text-sm text-gray-600">Reference ID</p>
                <p className="text-xl font-bold">{bookingReference}</p>
              </div>
            </div>
          ))}
        </m.div>
        <div className="flex gap-3 text-white print:hidden">
          <button type="button" onClick={onClose} className={`${buttonStyle} bg-gray-600 text-white text-lg`}>CLOSE</button>
          <button type="button" onClick={() => window.print()} className={`${buttonStyle} flex items-center justify-center gap-2 bg-cyan-500 text-white text-lg`}>
            <IconPrinter size={24} />
            PRINT
          </button>
        </div>
      </div>
    </m.div>,
    document.body
  );
}