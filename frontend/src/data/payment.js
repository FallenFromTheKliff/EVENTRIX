import { emailPattern, phonePattern } from "./details";

import PaymentGCash from "../assets/images/Payment-GCash.webp";
import PaymentPayPal from "../assets/images/Payment-PayPal.webp";

export const paymentMethods = [
  { label: "GCASH", image: PaymentGCash, field: "Mobile No.:", placeholder: "Must be 11 digits", pattern: phonePattern, maxLength: 11 },
  { label: "PAYPAL", image: PaymentPayPal, field: "Email:", placeholder: "Enter your PayPal email", pattern: emailPattern }
];

export const hideReference = (value) => value?.includes("@")
  ? value.replace(/^(.{2}).*(@.*)$/, "$1•••$2")
  : value?.replace(/^(\d{4})\d+(\d{4})$/, "$1 ••• $2");