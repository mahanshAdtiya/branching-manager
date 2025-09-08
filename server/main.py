import os
import uvicorn
from loguru import logger
from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routers.story_router import router as story_router
from app.routers.love_interest_router import router as love_interest_router
from app.routers.chapter_router import router as chapter_router
from app.routers.timeline_router import router as timeline_router
from app.routers.node_router import router as node_router
from app.db.redis import initialize_redis

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    redis = initialize_redis()
    if not redis:
        # If Redis is critical, fail fast:
        raise RuntimeError("Failed to initialize Redis. Check REDIS_URL / REDIS_TOKEN.")
    app.state.redis = redis
    yield

app = FastAPI(title="Branching Manager Backend", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "I'm ready, I'm ready, I'm ready!"}

app.include_router(story_router)
app.include_router(love_interest_router)
app.include_router(chapter_router)
app.include_router(timeline_router)
app.include_router(node_router)
if __name__ == "__main__":
    port = int(os.getenv("PORT", 8080))
    uvicorn.run("main:app", host="0.0.0.0", port=port)
