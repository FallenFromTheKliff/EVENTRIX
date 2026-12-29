import { Children } from "react";
import { AnimatePresence } from "motion/react";

export default function Popups({ children, ...props }) {
  return <AnimatePresence {...props}>{Children.toArray(children)}</AnimatePresence>;
}