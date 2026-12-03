import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { decryptSecret } from "@/lib/crypto";
import { callUserLLM, LLMProvider } from "@/lib/llm-router";

function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: Request) {
  try {
    const { userId, provider, mode, prompt } = await req.json();
    if (!userId || !provider || !prompt) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const supabase = getAdminSupabase();
    const { data: keyRow, error } = await supabase
      .from("user_api_keys")
      .select("encrypted_key")
      .eq("user_id", userId)
      .eq("provider", provider)
      .single();

    if (error || !keyRow) {
      return NextResponse.json({ error: `No ${provider} API key saved for this account.` }, { status: 400 });
    }

    const apiKey = decryptSecret(keyRow.encrypted_key);
    const result = await callUserLLM(provider as LLMProvider, apiKey, prompt, mode || "commercial");

    await supabase.from("projects").insert({
      user_id: userId,
      title: result.title || "Untitled Reel",
      mode: mode || "commercial",
      prompt,
      voiceover_script: result.voiceover_script,
      html_artifact: result.html_artifact,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Generation failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
