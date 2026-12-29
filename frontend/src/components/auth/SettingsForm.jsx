import { useForm } from "react-hook-form";
import { IconCheck } from "@tabler/icons-react";

import { actionStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import EventField from "../events/EventField";
import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";

export default function SettingsForm({ fields, text, busy, success, failure, children, onSave }) {
  const { register, handleSubmit, reset, getValues, formState: { errors } } = useForm();
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();

  const onSubmission = (data) => runner(async () => {
    try {
      await onSave(data);
      reset();
      if (success) succeed(success);
    } catch (error) {
      fail(failure, error);
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmission)} noValidate className="flex flex-col gap-4">
      {children}
      {fields.map(({ name, rules, matches, ...field }) => (
        <EventField
          key={name}
          disabled={loading}
          error={errors[name]?.message}
          {...field}
          {...register(name, matches ? { validate: (value) => value === getValues(matches) || "Passwords do not match!" } : rules)}
        />
      ))}
      <div className="flex justify-end">
        <button type="submit" disabled={loading} className={`${actionStyle} bg-green-500 text-white max-sm:w-full`}>
          {!loading && <IconCheck size={20} />}
          {texter(text, busy)}
        </button>
      </div>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </form>
  )
}