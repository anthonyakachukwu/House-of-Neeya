"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components";
import Input from "@/components/ui/Input";
import { requestPasswordReset } from "../api/password.services";
import { forgotPasswordSchema, type ForgotPasswordValues } from "../schema/password.schema";
import AuthShell, { AuthMessage } from "./AuthShell";

const ForgotPasswordForm = ({ expired }: { expired?: boolean }) => {
  const [formError, setFormError] = useState(
    expired ? "That reset link has expired or could not be opened here. Request a new one." : "",
  );
  const [notice, setNotice] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async ({ email }: ForgotPasswordValues) => {
    setFormError("");
    setNotice("");
    try {
      await requestPasswordReset(email);
      // Same message either way, so nobody can check which emails have accounts.
      setNotice("If that email has an account, a reset link is on its way. Check your inbox and spam folder.");
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not send the link. Try again.");
    }
  };

  return (
    <AuthShell tag="Account help" title="Forgot password" subtitle="Enter your email and we will send you a reset link.">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <AuthMessage>{formError}</AuthMessage>}
        {notice && <AuthMessage tone="success">{notice}</AuthMessage>}
        <Input
          id="email"
          type="email"
          label="Email *"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending link..." : "Send reset link"}
        </Button>
      </form>
      <Link href="/login" className="text-center text-xs underline underline-offset-4">
        Back to sign in
      </Link>
    </AuthShell>
  );
};

export default ForgotPasswordForm;
