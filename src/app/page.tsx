"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import type { User } from "@supabase/supabase-js";

export default function HomePage() {
  const supabase = createSupabaseBrowser();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [provider, setProvider] = useState<"gemini" | "claude" | "openai">("gemini");
  const [apiKey, setApiKey] = useState("");
  const [mode, setMode] = useState("commercial");
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<{ title?: string; voiceover_script?: string; html_artifact?: string } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  async function signInGoogle() {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
  }

  async function signInEmail(isSignUp: boolean) {
    setStatus("Authenticating...");
    const fn = isSignUp
      ? supabase.auth.signUp({ email, password })
      : supabase.auth.signInWithPassword({ email, password });
    const { error } = await fn;
    setStatus(error ? error.message : isSignUp ? "Check email to confirm!" : "Signed in!");
  }

  async function saveKey() {
    if (!user || !apiKey) return;
    setStatus("Encrypting & saving API key...");
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, provider, apiKey }),
    });
    const data = await res.json();
    setApiKey("");
    setStatus(data.ok ? `Saved ${provider} key securely!` : data.error);
  }

  async function generateVideo() {
    if (!user || !prompt) return;
    setStatus("Generating script & 2D animation...");
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, provider, mode, prompt }),
    });
    const data = await res.json();
    if (data.error) { setStatus(data.error); return; }
    setResult(data);
    setStatus("Ready!");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-slate-900 p-8 border border-slate-800 space-y-4">
          <h1 className="text-2xl font-bold text-orange-400">AI Creator Studio Pro</h1>
          <p className="text-sm text-slate-400">Sign in to connect your LLM key & create 2D Reels.</p>
          <button onClick={signInGoogle} className="w-full rounded-lg bg-white text-slate-900 font-semibold py-2.5">
            Continue with Google
          </button>
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button onClick={() => signInEmail(false)} className="flex-1 rounded-lg bg-orange-600 py-2 text-sm font-semibold">Sign In</button>
              <button onClick={() => signInEmail(true)} className="flex-1 rounded-lg bg-slate-800 py-2 text-sm font-semibold">Sign Up</button>
            </div>
          </div>
          {status && <p className="text-xs text-amber-400">{status}</p>}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 max-w-7xl mx-auto space-y-6">
      <header className="flex items-center justify-between border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-orange-400">AI Creator Studio Pro</h1>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-400">{user.email}</span>
          <button onClick={() => supabase.auth.signOut()} className="rounded bg-slate-800 px-3 py-1">Sign Out</button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="space-y-4 bg-slate-900 p-5 rounded-2xl border border-slate-800">
          <h2 className="font-semibold">1. Connect Your LLM Key (Encrypted)</h2>
          <div className="flex gap-2">
            <select value={provider} onChange={(e) => setProvider(e.target.value as "gemini" | "claude" | "openai")} className="rounded-lg bg-slate-800 px-3 py-2 text-sm">
              <option value="gemini">Gemini</option>
              <option value="claude">Claude</option>
              <option value="openai">OpenAI</option>
            </select>
            <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste API Key" className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm" />
            <button onClick={saveKey} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold">Save</button>
          </div>

          <h2 className="font-semibold pt-2">2. Create 2D Reel / Story</h2>
          <select value={mode} onChange={(e) => setMode(e.target.value)} className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm">
            <option value="commercial">Commercial Ad Mode</option>
            <option value="story">Story Mode</option>
            <option value="creator">Content Creator Mode</option>
            <option value="educational">Educational Mode</option>
            <option value="trend">Trend-Based Mode</option>
          </select>
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} placeholder="Apna topic ya story likhein..." className="w-full rounded-lg bg-slate-800 p-3 text-sm" />
          <button onClick={generateVideo} className="w-full rounded-lg bg-orange-600 py-2.5 font-semibold">Generate 2D Video</button>
          {status && <p className="text-xs text-amber-400">{status}</p>}

          {result?.voiceover_script && (
            <div className="bg-slate-950 p-3 rounded-lg text-xs text-slate-300 whitespace-pre-wrap">
              <strong className="text-orange-400 block mb-1">Voiceover Script:</strong>
              {result.voiceover_script}
            </div>
          )}
        </section>

        <section className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col">
          <h2 className="font-semibold mb-3">Live 2D Animation Preview</h2>
          {result?.html_artifact ? (
            <iframe title="Preview" srcDoc={result.html_artifact} className="w-full flex-1 min-h-[540px] rounded-xl bg-black border border-slate-800" />
          ) : (
            <div className="flex-1 min-h-[540px] flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-xl">
              Generated 2D animation yahan play hogi
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
