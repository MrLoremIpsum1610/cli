"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  AUTH_ERROR_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_SUBMIT_BUTTON_CLASS,
  mapAuthErrorMessage,
  resolveAuthResponseError,
  type AuthApiErrorPayload,
} from "@/components/auth/auth-shell";
import { SocialAuthButtons } from "@/components/auth/social-auth-buttons";
import { QuixLoader } from "@/components/vendor/quix";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";

interface LoginFormProps {
  locale: Locale;
  dict: Dictionary;
}

interface LoginSuccessPayload {
  user?: {
    role?: string;
  };
}

export function LoginForm({ locale, dict }: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const emailId = useId();
  const emailErrorId = useId();
  const passwordId = useId();
  const passwordErrorId = useId();

  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { fields, errors: errorMessages, login } = dict.auth;
  const emailError = mapAuthErrorMessage(errors.email?.message, errorMessages);
  const passwordError = mapAuthErrorMessage(
    errors.password?.message,
    errorMessages
  );

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      let payload: (AuthApiErrorPayload & LoginSuccessPayload) | null = null;
      try {
        payload = (await response.json()) as AuthApiErrorPayload &
          LoginSuccessPayload;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        if (response.status === 400 && payload?.fieldErrors) {
          const emailFieldError = payload.fieldErrors.email?.[0];
          const passwordFieldError = payload.fieldErrors.password?.[0];
          if (emailFieldError) {
            setError("email", { message: emailFieldError });
          }
          if (passwordFieldError) {
            setError("password", { message: passwordFieldError });
          }
        }

        const resolvedMessage = resolveAuthResponseError(
          response.status,
          payload,
          errorMessages
        );
        setFormError(resolvedMessage);
        toast.error(resolvedMessage);
        return;
      }

      toast.success(login.successToast);
      const role = payload?.user?.role === "ADMIN" ? "ADMIN" : "USER";
      const destination =
        role === "ADMIN" ? `/${locale}/admin` : `/${locale}/dashboard`;
      router.push(destination);
      router.refresh();
    } catch {
      setFormError(errorMessages.networkError);
      toast.error(errorMessages.networkError);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <SocialAuthButtons
        mode="login"
        copy={dict.auth.social}
        onFallbackToEmail={() => setFocus("email")}
      />

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 ps-3.5 pe-3.5 py-3 text-start text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0 text-red-400"
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={emailId} className={AUTH_LABEL_CLASS}>
          {fields.emailLabel}
        </label>
        <input
          id={emailId}
          type="email"
          dir="ltr"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          required
          placeholder={fields.emailPlaceholder}
          aria-invalid={emailError ? "true" : "false"}
          aria-describedby={emailError ? emailErrorId : undefined}
          className={AUTH_INPUT_CLASS}
          {...register("email")}
        />
        {emailError ? (
          <p id={emailErrorId} className={AUTH_ERROR_CLASS}>
            {emailError}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={passwordId} className={AUTH_LABEL_CLASS}>
          {fields.passwordLabel}
        </label>
        <div className="relative" dir="ltr">
          <input
            id={passwordId}
            type={showPassword ? "text" : "password"}
            dir="ltr"
            autoComplete="current-password"
            enterKeyHint="done"
            required
            placeholder={fields.passwordLoginPlaceholder}
            aria-invalid={passwordError ? "true" : "false"}
            aria-describedby={passwordError ? passwordErrorId : undefined}
            className={cn(AUTH_INPUT_CLASS, "pe-12")}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={
              showPassword ? fields.hidePassword : fields.showPassword
            }
            className="absolute inset-y-0 end-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-e-lg text-zinc-400 transition-colors hover:text-zinc-100"
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {passwordError ? (
          <p id={passwordErrorId} className={AUTH_ERROR_CLASS}>
            {passwordError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={AUTH_SUBMIT_BUTTON_CLASS}
      >
        {isSubmitting ? (
          <>
            <QuixLoader
              type="dot-sparkle"
              size={20}
              color="#09090b"
              className="shrink-0"
            />
            <span>{login.submitting}</span>
          </>
        ) : (
          <span>{login.submit}</span>
        )}
      </button>
    </form>
  );
}
