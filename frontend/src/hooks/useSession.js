import { useEffect } from "react";

import { useAuth } from "../store/useAuth";
import { useCart } from "../store/useCart";
import { useNotifications } from "../store/useNotifications";

export default function useSession(role) {
  useEffect(() => {
    if (!role) return;

    const { refreshNotifications } = useNotifications.getState();

    useAuth.getState().refreshProfile();
    refreshNotifications();
    if (role === "USER") useCart.getState().refreshCart();

    const timer = setInterval(() => {
      if (!document.hidden) refreshNotifications();
    }, 60000);
    return () => clearInterval(timer);
  }, [role]);
}