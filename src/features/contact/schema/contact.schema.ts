import { z } from "zod";

export const CONTACT_SUBJECTS = [
  "Order Enquiry",
  "Returns & Exchanges",
  "Product Question",
  "Collaboration",
  "Others",
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.email("Enter a valid email address").max(120),
  subject: z.enum(CONTACT_SUBJECTS, { error: "Select a topic" }),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
  website: z.string().optional(), // honeypot, real users leave it empty
});

export type ContactValues = z.infer<typeof contactSchema>;