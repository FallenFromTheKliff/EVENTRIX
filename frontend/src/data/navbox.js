import { IconCalendarEvent, IconCalendarPlus, IconChartBar, IconHelpCircle, IconHome, IconInfoCircle, IconLayoutDashboard, IconLifebuoy, IconMessageQuestion, IconMessageStar, IconReceipt, IconSettings, IconTicket, IconUser, IconUsers } from "@tabler/icons-react";

export const sectionsss = [
  { id: "home", to: "/#home", label: "Home", icon: IconHome },
  { id: "events", to: "/#events", label: "Events", icon: IconCalendarEvent },
  { id: "about", to: "/#about", label: "About", icon: IconInfoCircle },
  { id: "support", to: "/#support", label: "Support", icon: IconLifebuoy },
  { id: "questions", to: "/#questions", label: "FAQs", icon: IconMessageQuestion }
]

export const rolesss = {
  USER: [
    {
      category: "Main",
      links: [
        { to: "/home", label: "Home", icon: IconHome },
        { to: "/events", label: "Events", icon: IconCalendarEvent },
        { to: "/support", label: "Support", icon: IconHelpCircle }
      ]
    },
    {
      category: "Events",
      links: [
        { to: "/bookings", label: "My Bookings", icon: IconTicket },
        { to: "/reviews", label: "My Reviews", icon: IconMessageStar }
      ]
    }
  ],
  ADMIN: [
    {
      category: "Main",
      links: [
        { to: "/dashboard", label: "Dashboard", icon: IconLayoutDashboard },
        { to: "/reception", label: "Reception", icon: IconMessageStar },
        { to: "/transactions", label: "Transactions", icon: IconReceipt }
      ]
    },
    {
      category: "Events",
      links: [
        { to: "/add-event", label: "Add Event", icon: IconCalendarPlus },
        { to: "/events", label: "Manage Events", icon: IconCalendarEvent }
      ]
    }
  ]
}

export const menusss = [
  { to: "/profile", label: "Profile", icon: IconUser },
  { to: "/settings", label: "Settings", icon: IconSettings }
]

export const backLabels = {
  "/bookings": "My Bookings",
  "/cart": "My Cart",
  "/transactions": "Transaction History",
  "/home": "Home"
}

export const tabs = [
  { label: "OVERVIEW", icon: IconChartBar },
  { label: "USERS", icon: IconUsers }
];