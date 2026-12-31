import { useAuth } from "../../store/useAuth";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import ConfirmModal from "../ui/ConfirmModal";

export default function LogoutPrompt({ onClose }) {
  const logoutEverywhere = useAuth((state) => state.logoutEverywhere);
  const { loading, runner, texter } = useLoadingText();
  const { message, fail } = useMessage();

  const handleLogout = () => runner(async () => {
    try {
      await logoutEverywhere();
    } catch (error) {
      fail("Failed to log out of all devices!", error);
    }
  });

  if (message) return <ConfirmModal {...message} onClose={onClose} />;

  return (
    <ConfirmModal
      message="Password changed!"
      description="Do you want to log out of all devices? This one is included, so you will sign in again with your new password."
      confirmText={texter("LOG OUT ALL", "LOGGING OUT")}
      loading={loading}
      onConfirm={handleLogout}
      onClose={onClose}
    />
  )
}