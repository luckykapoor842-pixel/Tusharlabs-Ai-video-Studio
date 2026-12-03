export type LLMProvider = "claude" | "openai" | "gemini";

const SYSTEM_PROMPT = `You are AI Creator Studio Pro. Turn the user's short prompt into:
1. A timed Hindi/Hinglish/English voiceover script (20-40s).
2. A complete, self-contained HTML5 <canvas> 2D animation (1080x1920 9:16 + 16:9 toggle, dark ink outlines, full-body grounded characters, 3-layer backgrounds, Reels safe-zone captions, and a Download Video button using MediaRecorder).
Return valid JSON: { "title": string, "voiceover_script": string, "html_artifact": string }`;

export async function callUserLLM(
  provider: LLMProvider,
  apiKey: string,
  userPrompt: string,
  mode: string
): Promise<{ title: string; voiceover_script: string; html_artifact: string }> {
  const fullPrompt = `Mode: ${mode}\nRequest: ${userPrompt}`;

  if (provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: fullPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI error: ${await res.text()}`);
    const data = await res.json();
    return JSON.parse(data.choices[0].message.content);
  }

  if (provider === "claude") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-latest",
        max_tokens: 4096,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: fullPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Claude error: ${await res.text()}`);
    const data = await res.json();
    return JSON.parse(data.content[0].text);
  }

  // Gemini
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini error: ${await res.text()}`);
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text);
}
