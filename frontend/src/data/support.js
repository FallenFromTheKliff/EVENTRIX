import { IconClock, IconCreditCard, IconMail, IconMapPin, IconPhone, IconSearch, IconTicket } from "@tabler/icons-react";

export const contacts = [
  { label: "Email", value: "info@eventrix.com", icon: IconMail },
  { label: "Hotline", value: "+63 912 354 6789 (Philippines)", icon: IconPhone },
  { label: "Office Address", value: "EVENTRIX Tower, Makati City, Philippines", icon: IconMapPin },
  { label: "Operating Hours", value: "Monday - Friday, 9:00 AM - 6:00 PM (UTC+8)", icon: IconClock }
]

export const faqs = [
  { question: "How do I book a ticket on EVENTRIX?", answer: "You can book a ticket on EVENTRIX by visiting our website and browsing the available events!" },
  { question: "Can I book multiple tickets at once?", answer: "Yes, you can select multiple tickets or adjust ticket quantities before checking out." },
  { question: "What payment methods are accepted?", answer: "We accept most known credit cards, debit cards, and e-wallets such as GCash and PayPal." },
  { question: "How will I receive my ticket(s)?", answer: "After a successful booking, your e-ticket will be sent to your registered email address. You can also access it anytime under \"My Bookings\" in your EVENTRIX account!" },
  { question: "Do I need to print my ticket?", answer: "Not necessarily, as most events accept digital tickets. You can just show your e-ticket or QR code at the venue entrance!" },
  { question: "Can I transfer my ticket to someone else?", answer: "EVENTRIX only permits it depending on the policy of the event organizer. Please check the event's terms before completing your purchase." },
  { question: "Can I cancel or refund my ticket?", answer: "Cancellations and refunds depend on the rules of the event organizer. Kindly refer to their refund policy before booking." },
  { question: "What happens if I lose my ticket?", answer: "Your e-ticket is always available under \"My Bookings\" in your EVENTRIX account. You can re-download or show it anytime!" },
  { question: "Why didn't I receive my ticket via email?", answer: "Please check your Spam or Promotions folder first. If it's not there, contact us at info@eventrix.com with your booking reference number for assistance." },
  { question: "Who do I contact for further help?", answer: "Our support team is always ready to assist! You can reach us through info@eventrix.com or physically at EVENTRIX Tower in Makati City." }
]

export const guide = [
  { title: "Browse", text: "Search by name, category or date", icon: IconSearch },
  { title: "Book", text: "Choose STANDARD or VIP tickets", icon: IconTicket },
  { title: "Pay", text: "Check out with GCash or PayPal", icon: IconCreditCard }
];