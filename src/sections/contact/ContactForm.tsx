"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components";
import SectionLayout from "@/components/layout/SectionLayout";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/SelectInput";
import Textarea from "@/components/ui/TextArea";
import { AuthMessage } from "@/features/auth/components/AuthShell";
import { sendContactMessage } from "@/features/contact/api/contact.services";
import {
  CONTACT_SUBJECTS,
  contactSchema,
  type ContactValues,
} from "@/features/contact/schema/contact.schema";

const ContactForm = () => {
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values: ContactValues) => {
    setStatus(null);
    try {
      const { message } = await sendContactMessage(values);
      setStatus({ tone: "success", text: message });
      reset();
    } catch (e) {
      setStatus({
        tone: "error",
        text: e instanceof Error ? e.message : "Could not send your message.",
      });
    }
  };

  return (
    <SectionLayout id="contact-form" className="flex flex-col md:flex-row md:justify-between">
      <div className="flex flex-col w-full md:w-auto md:min-w-100">
        <SectionLayout.Tag>Reach Us</SectionLayout.Tag>
        <SectionLayout.Heading className="leading-normal">
          We&apos;d love to <br /> hear from you.
        </SectionLayout.Heading>
        <hr className="w-20 border-primary" />
      </div>
      <form
        className="flex flex-col gap-4 bg-white rounded-lg px-6 py-15 w-full md:w-auto"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <SectionLayout.Heading className="text-[clamp(18px,14vw,24px)] font-semibold">
          Send a Message
        </SectionLayout.Heading>
        <hr className="w-20 border-primary" />
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <Input
            id="name"
            type="text"
            label="Name *"
            placeholder="Your full name"
            autoComplete="name"
            className="md:min-w-70"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            id="email"
            type="email"
            label="Email *"
            placeholder="johndoe@email.com"
            autoComplete="email"
            className="md:min-w-70"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>
        <Select
          id="subject"
          label="Subject *"
          error={errors.subject?.message}
          {...register("subject")}
        >
          <option value="">Select a topic</option>
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </Select>
        <Textarea
          id="message"
          label="Message *"
          error={errors.message?.message}
          {...register("message")}
        />
        {/* Honeypot: hidden from people, bots tend to fill it */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
          {...register("website")}
        />
        {status && <AuthMessage tone={status.tone}>{status.text}</AuthMessage>}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Submit"}
        </Button>
      </form>
    </SectionLayout>
  );
};

export default ContactForm;