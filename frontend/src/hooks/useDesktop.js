import { useEffect, useEffectEvent } from "react";

export default function useDesktop(onDesktop) {
  const handleDesktop = useEffectEvent(({ matches }) => {
    if (matches) onDesktop();
  });

  useEffect(() => {
    const query = window.matchMedia("(min-width: 64rem)");
    const handleChange = (e) => handleDesktop(e);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);
}