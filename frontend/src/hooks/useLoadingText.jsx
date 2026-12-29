import { useState } from "react";

import Equalizer from "../components/ui/Equalizer";

export default function useLoadingText(delay = 1000) {
  const [loading, setLoading] = useState(false);

  const runner = async (action) => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      await action();
    } finally {
      setLoading(false);
    }
  };

  const texter = (idle, busy) => loading ? (
    <span className="flex flex-row items-center justify-center gap-2">
      <Equalizer />
      {busy}
    </span>
  ) : (
    <span>{idle}</span>
  );

  return { loading, runner, texter };
}