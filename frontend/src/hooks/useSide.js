import { useState } from "react";

export default function useSide(index) {
  const [trail, setTrail] = useState([index, index]);

  if (trail[1] !== index) setTrail([trail[1], index]);

  return Math.sign(trail[1] - trail[0]);
}