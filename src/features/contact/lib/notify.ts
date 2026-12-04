import { Resend } from "resend";

export async function notifyStore(options: {
  subject: string;
  text: string;
  replyTo?: string;
}) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_EMAIL;
  if (!key || !to) return;

  const { error } = await new Resend(key).emails.send({
    from: "House of Neeya <onboarding@resend.dev>",
    to,
    subject: options.subject,
    text: options.text,
    replyTo: options.replyTo,
  });
  
  if (error) console.error("contact: notify failed", error);
}