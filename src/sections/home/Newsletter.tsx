"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components";
import SectionLayout from "@/components/layout/SectionLayout";
import Input from "@/components/ui/Input";
import { subscribeToNewsletter } from "@/features/newsletter/api/newsletter.services";
import {
  newsletterSchema,
  type NewsletterValues,
} from "@/features/newsletter/schema/newsletter.schema";

const Newsletter = () => {
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema) });

  const onSubmit = async (values: NewsletterValues) => {
    setStatus(null);
    try {
      const { message } = await subscribeToNewsletter(values);
      setStatus({ tone: "success", text: message });
      reset();
    } catch (e) {
      setStatus({
        tone: "error",
        text: e instanceof Error ? e.message : "Could not subscribe you.",
      });
    }
  };

  return (
    <SectionLayout className="flex flex-col items-center bg-white">
      <div className="flex flex-col items-center py-15 px-8 rounded-lg w-full bg-foreground text-background">
        <SectionLayout.Tag>Stay in the Loop</SectionLayout.Tag>
        <SectionLayout.Heading className="mb-2!">
          First to know. First to shop.
        </SectionLayout.Heading>
        <SectionLayout.Subheading className="text-center text-background/60 mb-7! mt-0!">
          Subscribe for exclusive early access to new drops, styling tips, and
          special offers.
        </SectionLayout.Subheading>
        <form
          className="flex flex-wrap items-start justify-center gap-2 w-full max-w-150 mx-auto"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <Input
            variant="secondary"
            type="email"
            aria-label="Email address"
            placeholder="Your email address"
            autoComplete="email"
            className="min-w-0 sm:min-w-70"
            error={errors.email?.message}
            {...register("email")}
          />
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
            {...register("website")}
          />
          <Button type="submit" className="sm:w-auto" disabled={isSubmitting}>
            {isSubmitting ? "Subscribing..." : "Subscribe"}
          </Button>
        </form>
        {status && (
          <p
            role={status.tone === "error" ? "alert" : "status"}
            className={`mt-4 text-sm text-center ${status.tone === "error" ? "text-red-400" : "text-primary"}`}
          >
            {status.text}
          </p>
        )}
      </div>
    </SectionLayout>
  );
};

export default Newsletter;