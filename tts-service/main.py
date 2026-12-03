from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
import edge_tts

app = FastAPI(title="AI Creator Studio Pro - Free TTS Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

VOICES = {
    "hi-male": "hi-IN-MadhurNeural",
    "hi-female": "hi-IN-SwaraNeural",
    "en-in-male": "en-IN-PrabhatNeural",
    "en-us-male": "en-US-AndrewNeural",
}


class TTSRequest(BaseModel):
    text: str
    voice: str = "hi-male"
    rate: str = "+0%"


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/tts")
async def generate_tts(req: TTSRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    voice_name = VOICES.get(req.voice, req.voice)
    comm = edge_tts.Communicate(text=req.text, voice=voice_name, rate=req.rate)
    audio_bytes = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio_bytes.extend(chunk["data"])
    return Response(content=bytes(audio_bytes), media_type="audio/mpeg")
