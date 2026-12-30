import { useAnimations } from "../store/useAnimations";

export default function useAnimated(kind) {
  const on = useAnimations((state) => state.ready && state[kind]);

  return (animation) => on ? animation : {};
}