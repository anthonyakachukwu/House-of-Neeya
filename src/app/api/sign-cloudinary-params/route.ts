import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@/utils/supabase/server";

const FOLDER = "house-of-neeya";
// brand-category-uniqueid, lowercase letters, digits and hyphens only
const PUBLIC_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*-[a-z0-9]{8}$/;

export async function POST(request: NextRequest) {
  // Only admins may sign uploads
  const supabase = createClient(await cookies());
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.app_metadata?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { paramsToSign } = await request.json();

  // Don't sign anything the browser sends blindly
  if (
    paramsToSign?.folder !== FOLDER ||
    !PUBLIC_ID.test(String(paramsToSign?.public_id ?? ""))
  ) {
    return NextResponse.json({ error: "Invalid upload params" }, { status: 400 });
  }

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET!,
  );
  return NextResponse.json({ signature });
}