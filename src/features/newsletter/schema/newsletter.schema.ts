import { z } from "zod";

export const newsletterSchema = z.object({
    email: z.email("Enter a valid email address").max(120),
    website: z.string().optional(), // honeypot, real users leave it empty
})

export type NewsletterValues = z.infer<typeof newsletterSchema>;