import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { newsletterSchema } from "@/features/newsletter/schema/newsletter.schema";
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

    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Check the form and try again.", 400);
    }
    const { website, ...input } = parsed.data;

    // Honeypot filled: pretend it worked, store nothing.
    if (website) return NextResponse.json({ message: "Thanks for subscribing to our newsletter!." }, { status: 201 });

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error("newsletter: SUPABASE_SERVICE_ROLE_KEY is not configured");
      return fail("Newsletter subscriptions are not available right now. Please contact an admin.", 500);
    }

    const { error } = await createAdminClient()
      .from("Newsletter subscribers")
      .insert(input);
    if (error) {
      console.error("newsletter: insert failed", error);
      return fail("Could not subscribe to the newsletter. Please try again.", 500);
    }

    // The message is saved, so a failed email must not fail the request.
    await notifyStore({
      subject: `New Newsletter Subscription: ${input.email}`,
      text: `<${input.email}> just subscribed to the newsletter.`,
      replyTo: input.email,
    });

    return NextResponse.json(
      { message: "Thanks for subscribing to our newsletter!" },
      { status: 201 },
    );
  } catch (error) {
    console.error("newsletter: unexpected failure", error);
    return fail("Could not subscribe to the newsletter. Please try again.", 500);
  }
}