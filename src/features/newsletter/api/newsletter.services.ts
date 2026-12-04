import { postJson } from "@/lib/postJson";
import { type NewsletterValues } from "../schema/newsletter.schema";

export const subscribeToNewsletter = async (values: NewsletterValues) => 
  postJson<{ message: string }>("/api/newsletter", values);