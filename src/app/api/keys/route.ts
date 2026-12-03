import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { encryptSecret } from "@/lib/crypto";

function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: Request) {
  try {
    const { userId, provider, apiKey } = await req.json();
    if (!userId || !provider || !apiKey) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }
    const encrypted_key = encryptSecret(apiKey.trim());
    const supabase = getAdminSupabase();
    const { error } = await supabase
      .from("user_api_keys")
      .upsert({ user_id: userId, provider, encrypted_key }, { onConflict: "user_id,provider" });
    if (error) throw error;
    return NextResponse.json({ ok: true, provider });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save key";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
