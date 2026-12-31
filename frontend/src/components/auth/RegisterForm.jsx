import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { IconLock, IconMail, IconPhone, IconUser } from "@tabler/icons-react";

import { useAuth } from "../../store/useAuth";

import { emailPattern, phonePattern } from "../../data/details";
import { actionStyle, registerInputStyle } from "../../utils/styles";

import useLoadingText from "../../hooks/useLoadingText";
import useMessage from "../../hooks/useMessage";

import ConfirmModal from "../ui/ConfirmModal";
import Popups from "../ui/Popups";
import AuthField from "./AuthField";
import SocialButtons from "./SocialButtons";

export default function RegisterForm() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const registerUser = useAuth((state) => state.register);
  const { loading, runner, texter } = useLoadingText();
  const { message, succeed, fail, closeMessage } = useMessage();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmission = (data) => runner(async () => {
    try {
      await registerUser(data);
      succeed("Account created!");
    } catch (error) {
      fail("Failed to register account!", error);
    }
  });

  const handleClose = () => {
    closeMessage();
    if (message?.type === "success") navigate("/auth", { state: { ...state, mode: "login" }, replace: true });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold sm:text-center">SIGN UP</h2>
      <form onSubmit={handleSubmit(onSubmission)} noValidate className="mt-5 space-y-2">
        <AuthField
          label="Name"
          icon={IconUser}
          placeholder="Enter your full name"
          className={registerInputStyle}
          error={errors.name?.message}
          {...register("name", { required: "Name is required!" })}
        />
        <AuthField
          type="email"
          label="Email"
          icon={IconMail}
          placeholder="Enter a valid email"
          className={registerInputStyle}
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required!",
            pattern: { value: emailPattern, message: "Enter a valid email address!" }
          })}
        />
        <AuthField
          label="Contact No."
          icon={IconPhone}
          placeholder="Must be 11 digits"
          maxLength={11}
          className={registerInputStyle}
          error={errors.phoneNumber?.message}
          {...register("phoneNumber", {
            required: "Phone number is required!",
            pattern: { value: phonePattern, message: "Phone number must be 11 digits!" },
            onChange: (e) => { e.target.value = e.target.value.replace(/\D/g, ""); }
          })}
        />
        <AuthField
          type="password"
          label="Password"
          icon={IconLock}
          placeholder="Must have at least 8 characters"
          className={registerInputStyle}
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required!",
            minLength: { value: 8, message: "Password must be at least 8 characters!" }
          })}
        />
        <button type="submit" disabled={loading} className={`${actionStyle} w-full bg-yellow-500 text-white`}>
          {texter("SIGN UP", "SIGNING UP")}
        </button>
      </form>
      <SocialButtons />
      <p className="mt-6 text-center text-sm">
        Already have an account?{" "}
        <Link to="/auth" state={{ ...state, mode: "login" }} replace className="text-cyan-400 hover:underline">
          Login here.
        </Link>
      </p>
      <Popups>
        {message && <ConfirmModal {...message} onClose={handleClose} />}
      </Popups>
    </div>
  )
}