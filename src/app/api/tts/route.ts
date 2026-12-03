import { NextResponse } from "next/server";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const VOICES: Record<string, string> = {
  "hi-male": "hi-IN-MadhurNeural",
  "hi-female": "hi-IN-SwaraNeural",
  "en-in-male": "en-IN-PrabhatNeural",
  "en-us-male": "en-US-AndrewNeural",
};

export async function POST(req: Request) {
  try {
    const { text, voice = "hi-male" } = await req.json();
    if (!text || !String(text).trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const tts = new MsEdgeTTS();
    await tts.setMetadata(VOICES[voice] || voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const audioStream = tts.toStream(String(text).trim());

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
      audioStream.on("end", () => resolve());
      audioStream.on("error", reject);
    });

    return new NextResponse(Buffer.concat(chunks), {
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "TTS failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
