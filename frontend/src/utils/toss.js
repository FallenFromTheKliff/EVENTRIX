import { animate } from "motion/mini";

import { useAnimations } from "../store/useAnimations";

import { toss } from "../animations/presses";

const centerOf = (element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

export const tossTicket = async (button) => {
  const landing = document.getElementById("landing-ticket");
  if (!landing || !useAnimations.getState().presses) return;

  const from = centerOf(button);
  const to = centerOf(landing);
  const ticket = landing.parentElement.appendChild(landing.cloneNode(true));
  ticket.removeAttribute("id");
  ticket.classList.remove("invisible");
  await animate(ticket, ...toss(from.x - to.x, from.y - to.y));
  ticket.remove();
};