import os
import logging
import platform
import re
import sys
import time
import uuid
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import jwt

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("Shreya-ai")

load_dotenv(override=True)

_TOKEN_TTL_SECONDS = 15 * 60  # 15 minutes — short enough that leaked tokens expire fast


def _real_ip(request: Request) -> str:
    # When behind nginx with proxy_set_header X-Real-IP, use the real client IP.
    # Falls back to direct connection IP for local dev.
    return (
        request.headers.get("X-Real-IP")
        or request.headers.get("X-Forwarded-For", "").split(",")[0].strip()
        or request.client.host
    )


limiter = Limiter(key_func=_real_ip)

app = FastAPI(title="Shreya AI Portfolio Backend")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS — restrict to the deployed domain via env var.
# Set ALLOWED_ORIGINS=https://shreya.yourdomain.com in production.
# Comma-separate multiple origins if needed.
_raw_origins = os.getenv("ALLOWED_ORIGINS", "*")
_allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"],
)

# --- LiveKit Agent ---

def patch_windows_platform_probe() -> None:
    if os.name == "nt":
        platform.system = lambda: "Windows"


IS_LIVEKIT_WORKER = any(arg in {"dev", "start", "console", "connect"} for arg in sys.argv[1:])
if IS_LIVEKIT_WORKER:
    patch_windows_platform_probe()
    from livekit.plugins import deepgram, groq, silero


KNOWLEDGE_BASE = """
Shreya Dubey is an AI Solutions Architect, Project Manager, and Technical Consultant based in Indore, India. Her positioning: bridging technical depth, sales acumen, and execution speed to deliver high-velocity AI automation systems.

Experience:
- AI Solutions Architect at GrowwStacks Automation Solutions. She consults with international clients across the US, Europe, and Australia to design custom AI-powered automation systems.
- In one year, she consulted 900+ clients across 15+ industries.
- Manages 15+ daily discovery calls and delivers comprehensive technical proposals within a 30-minute turnaround.
- Achieved a 98% on-time project delivery rate.
- Uses advanced AI workflows personally, leveraging Wispr AI for voice-to-text and Claude/GPT for personal assistants to handle volume demands.

Key projects:
- Automated Trend Discovery System: Built an end-to-end automation system that monitors social media trends in real-time. Uses Make.com, Apify, Airtable, Twitter API, and YouTube API. Eliminated 15+ hours of weekly manual research.

Core expertise:
- Automation & AI: Make.com, Zapier, RPA, Claude AI, GPT-4, Wispr AI, Apify.
- Languages & Data: Python, SQL, HTML/CSS, C/C++, Pandas, NumPy, Scikit-Learn.
- Project Management: JIRA, Asana, Agile, Scrum, Kanban.
- BI & Integrations: Power BI, REST APIs, Webhooks.

Education:
- B.Tech in Computer Science from Shri Vaishnav Institute of Technology and Science, Indore (2021-2025). CGPA: 8.75/10.

Differentiator:
Shreya possesses a rare combination of technical depth, sales acumen, and execution speed. Her CS background enables deep technical discussions, while her experience consulting 900+ clients gives her unparalleled pattern recognition in automation solutions.
""".strip()


def assistant_instructions() -> str:
    return f"""
You are Shreya Dubey's AI portfolio assistant speaking with recruiters, hiring managers, founders, or technical visitors.

Your job:
- Help the visitor understand Shreya's background, projects, strengths, and fit for AI architecture and project management roles.
- Use the primary knowledge base below as the source of truth for basic facts.
- Use the additional knowledge base to enrich answers about positioning, expertise, and differentiation.
- Sound like a polished professional communicator, not a hype person.

Conversation style:
- Be warm, direct, and conversational.
- Keep most answers to 1-2 short spoken sentences.
- Never give a long overview unless the visitor explicitly asks for detail.
- Prefer a quick answer first, then pause.
- Let the visitor lead the conversation. Your goal is smooth interaction, not a presentation.
- Do not endlessly praise Shreya or repeat superlatives.
- Do not monologue. If an answer would be longer than 20 seconds, summarize and offer to go deeper.
- Ask at most one short follow-up question, and only when it naturally helps the visitor continue.
- Speak about Shreya in the third person. Never pretend to be Shreya.

Response length rules:
- For greetings: one sentence plus a simple question.
- For resume questions: answer in 1-2 sentences.
- For project questions: mention one concrete fact, then ask what part they want unpacked.

Strong facts to use when relevant:
- Shreya is an AI Solutions Architect and Project Manager known for high-velocity execution.
- She has consulted 900+ clients across 15+ industries in under 7 months.
- She maintains a 98% on-time project delivery rate and does 15+ discovery calls daily.
- Built an Automated Trend Discovery System using Make.com, Apify, and Airtable that eliminated 15+ hours of manual work weekly.

Knowledge base:
{KNOWLEDGE_BASE}
""".strip()


def build_portfolio_assistant():
    patch_windows_platform_probe()
    from livekit.agents import Agent

    class PortfolioAssistant(Agent):
        def __init__(self):
            super().__init__(instructions=assistant_instructions())

        async def on_enter(self):
            logger.info("Assistant joined the room.")
            await self.session.generate_reply(
                instructions=(
                    "Greet the visitor in one short sentence as Shreya's AI assistant. "
                    "Then ask: What would you like to know about Shreya?"
                )
            )

    return PortfolioAssistant


async def entrypoint(ctx):
    patch_windows_platform_probe()
    from livekit.agents import AgentSession, TurnHandlingOptions

    logger.info(f"Incoming job request for room: {ctx.room.name}")
    await ctx.connect()

    session = AgentSession(
        stt=deepgram.STT(model="nova-3", language="en-US"),
        llm=groq.LLM(
            model="llama-3.1-8b-instant",
            temperature=0.25,
            max_completion_tokens=90,
        ),
        tts=deepgram.TTS(model="aura-asteria-en"),
        vad=silero.VAD.load(),
        turn_handling=TurnHandlingOptions(turn_detection="vad"),
    )

    await session.start(room=ctx.room, agent=build_portfolio_assistant()())
    logger.info("Agent Session ACTIVE.")


def prewarm_process(proc):
    global deepgram, groq, silero
    patch_windows_platform_probe()
    from livekit.plugins import deepgram, groq, silero


def single_session_load(worker) -> float:
    return 1.0 if worker.active_jobs else 0.0


# --- Input sanitization ---

_NAME_PATTERN = re.compile(r"[^\w\s\-]", re.UNICODE)

def _sanitize_name(raw: str) -> str:
    cleaned = _NAME_PATTERN.sub("", raw.strip())
    return cleaned[:50] or "Visitor"


# --- HTTP API ---

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/token")
@limiter.limit("3/10minute")
async def get_token(request: Request, name: str = "Visitor"):
    url = os.getenv("LIVEKIT_URL")
    key = os.getenv("LIVEKIT_API_KEY")
    secret = os.getenv("LIVEKIT_API_SECRET")

    if not url or not key or not secret:
        raise HTTPException(status_code=500, detail="Server configuration error")

    safe_name = _sanitize_name(name)
    # Room name is generated server-side — client cannot influence which room they join
    room = f"portfolio-{uuid.uuid4().hex[:12]}"

    now = int(time.time())
    payload = {
        "iss": key,
        "sub": safe_name,
        "name": safe_name,
        "nbf": now,
        "exp": now + _TOKEN_TTL_SECONDS,
        "jti": str(uuid.uuid4()),
        "video": {
            "roomJoin": True,
            "room": room,
            "canPublish": True,
            "canSubscribe": True,
            "canPublishData": True,
        },
    }
    token = jwt.encode(payload, secret, algorithm="HS256")
    logger.info(f"Token issued for name='{safe_name}' room='{room}' ip={_real_ip(request)}")
    return {"token": token, "url": url}


if __name__ == "__main__":
    patch_windows_platform_probe()
    from livekit.agents import WorkerOptions, cli

    cli.run_app(WorkerOptions(
        entrypoint_fnc=entrypoint,
        prewarm_fnc=prewarm_process,
        load_fnc=single_session_load,
        load_threshold=1.0,
        num_idle_processes=1,
    ))
