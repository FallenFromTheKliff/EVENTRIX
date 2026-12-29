import { useEffect } from "react";
import { useBlocker } from "react-router";

export default function useUnsaved(unsaved) {
  useEffect(() => {
    if (!unsaved) return;

    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  return useBlocker(unsaved);
}