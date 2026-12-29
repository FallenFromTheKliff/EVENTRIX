import { useState } from "react";

export default function useMessage() {
  const [message, setMessage] = useState(null);

  return {
    message,
    succeed: (text) => setMessage({ type: "success", message: text }),
    fail: (text, error) => setMessage({ type: "error", message: typeof error?.response?.data === "string" && error.response.data || text }),
    closeMessage: () => setMessage(null)
  };
}