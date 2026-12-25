"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components";
import Input from "@/components/ui/Input";
import Loader from "@/components/ui/Loader";
import { updatePassword } from "../api/password.services";
import { useAuthUser } from "../hooks/useAuthUser";
import { resetPasswordSchema, type ResetPasswordValues } from "../schema/password.schema";
import AuthShell, { AuthMessage } from "./AuthShell";

const ResetPasswordForm = () => {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async ({ password }: ResetPasswordValues) => {
    setFormError("");
    try {
      const updated = await updatePassword(password);
      router.replace(updated.app_metadata?.role === "admin" ? "/admin/dashboard" : "/shop");
      router.refresh();
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Could not save your password. Try again.");
    }
  };

  if (loading) return <Loader />;

  if (!user || user.is_anonymous) {
    return (
      <AuthShell tag="Account help" title="Link needed" subtitle="Open the reset link from your email to choose a new password.">
        <Link href="/forgot-password" className="text-xs underline underline-offset-4">
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell tag="Account help" title="New password" subtitle={`Choose a new password for ${user.email}.`}>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <AuthMessage>{formError}</AuthMessage>}
        <Input
          id="password"
          type="password"
          label="New password *"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          id="confirmPassword"
          type="password"
          label="Confirm password *"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save new password"}
        </Button>
      </form>
    </AuthShell>
  );
};

export default ResetPasswordForm;
