import { supabase } from "@/utils/supabase/client";

export async function requestPasswordReset(email: string) {
  const { error } = await supabase().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
  });
  if (error) throw new Error(error.message);
}

export async function updatePassword(password: string) {
  const client = supabase();
  const { data, error } = await client.auth.updateUser({ password });
  if (error) throw new Error(error.message);

  // Sign out every other device. The password is already saved, so only log a failure.
  const { error: signOutError } = await client.auth.signOut({ scope: "others" });
  if (signOutError) console.error("Could not sign out other sessions:", signOutError);

  return data.user;
}
