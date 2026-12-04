import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { contactSchema } from "@/features/contact/schema/contact.schema";
import { notifyStore } from "@/features/contact/lib/notify";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return fail("Invalid request.", 400);
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check the form and try again.", 400);
    }
    const { website, ...input } = parsed.data;

    // Honeypot filled: pretend it worked, store nothing.
    if (website) return NextResponse.json({ message: "Message sent." }, { status: 201 });

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error("contact: SUPABASE_SERVICE_ROLE_KEY is not configured");
      return fail("Messages are not available right now. Please use WhatsApp.", 500);
    }

    const { error } = await createAdminClient()
      .from("Contact messages")
      .insert(input);
    if (error) {
      console.error("contact: insert failed", error);
      return fail("Could not send your message. Please try again.", 500);
    }

    // The message is saved, so a failed email must not fail the request.
    await notifyStore({
      subject: `New Message: ${input.subject}`,
      text: `From: ${input.name} <${input.email}>\n\n${input.message}`,
      replyTo: input.email,
    });

    return NextResponse.json(
      { message: "Thanks, we got your message and will reply soon." },
      { status: 201 },
    );
  } catch (error) {
    console.error("contact: unexpected failure", error);
    return fail("Could not send your message. Please try again.", 500);
  }
}