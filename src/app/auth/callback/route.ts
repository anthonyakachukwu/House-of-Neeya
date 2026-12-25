import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Email links land here: ?code= (default templates) or ?token= (recovery template).
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token");
  const isRecovery =
    searchParams.get("type") === "recovery" ||
    searchParams.get("next") === "/reset-password";

  const success = `${origin}${isRecovery ? "/reset-password" : "/shop"}`;
  const failure = `${origin}${isRecovery ? "/forgot-password?error=expired" : "/login"}`;

  if (tokenHash && isRecovery) {
    const supabase = createClient(await cookies());
    const { error } = await supabase.auth.verifyOtp({ type: "recovery", token_hash: tokenHash });
    if (!error) return NextResponse.redirect(success);
  } else if (code) {
    const supabase = createClient(await cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(success);
  }

  return NextResponse.redirect(failure);
}
