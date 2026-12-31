import { useState, useEffect } from "react";

import { sectionsss } from "../data/navbox";

export default function useActiveSection(enabled) {
  const [activeSection, setActiveSection] = useState("home");

  const handleSection = (id) => {
    setActiveSection(id);
    window.history.replaceState(window.history.state, "", `#${id}`);
  };

  useEffect(() => {
    if (!enabled) return;

    const sections = sectionsss.map(({ id }) => document.getElementById(id));
    const observer = new IntersectionObserver(() => {
      if (window.location.pathname !== "/") return;
      handleSection(sections.findLast((section) => section.getBoundingClientRect().top <= 80)?.id ?? "home");
    }, { rootMargin: `-80px 0px -${window.innerHeight - 81}px 0px` });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [enabled]);

  return [activeSection, handleSection];
}