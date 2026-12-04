import { postJson } from "@/lib/postJson";
import type { ContactValues } from "../schema/contact.schema";

export const sendContactMessage = (values: ContactValues) =>
  postJson<{ message: string }>("/api/contact", values);