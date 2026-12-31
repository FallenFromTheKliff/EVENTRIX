import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { IconLock, IconMail } from "@tabler/icons-react";

import { useAuth } from "../../store/useAuth";

import { emailPattern } from "../../data/details";
import { actionStyle, inputStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";
import AuthField from "./AuthField";
import SocialButtons from "./SocialButtons";

export default function LoginForm() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const login = useAuth((state) => state.login);
  const { loading, runner, texter } = useLoadingText();
  const { message, fail, closeMessage } = useMessage();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmission = (data) => runner(async () => {
    try {
      const { role } = await login(data);
      navigate(role === "ADMIN" ? "/dashboard" : state?.from ?? "/home", { state: state?.event });
    } catch (error) {
      fail("Unable to sign in!", error);
    }
  });

  return (
    <div>
      <h2 className="text-2xl font-bold sm:text-center">SIGN IN</h2>
      <form onSubmit={handleSubmit(onSubmission)} noValidate className="mt-5 space-y-3">
        <AuthField
          type="email"
          label="Email"
          icon={IconMail}
          placeholder="Enter your email"
          className={inputStyle}
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required!",
            pattern: { value: emailPattern, message: "Enter a valid email address!" }
          })}
        />
        <AuthField
          type="password"
          label="Password"
          icon={IconLock}
          placeholder="Enter your password"
          className={inputStyle}
          error={errors.password?.message}
          {...register("password", { required: "Password is required!" })}
        />
        <button type="submit" disabled={loading} className={`${actionStyle} w-full bg-cyan-500 text-white`}>
          {texter("SIGN IN", "SIGNING IN")}
        </button>
        <label className="flex min-h-6 items-center gap-2 text-sm">
          <input type="checkbox" className="size-4 accent-cyan-500 cursor-pointer" {...register("rememberMe")} />
          Remember me
        </label>
      </form>
      <SocialButtons />
      <p className="mt-6 text-center text-sm">
        Don't have an account?{" "}
        <Link to="/auth" state={{ ...state, mode: "register" }} replace className="text-yellow-400 hover:underline">
          Register here.
        </Link>
      </p>
      <Popups>
        {message && <ConfirmModal {...message} onClose={closeMessage} />}
      </Popups>
    </div>
  )
}