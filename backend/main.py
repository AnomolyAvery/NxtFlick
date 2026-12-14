from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, users, media, watchlist, recommendations
from redis import Redis
from config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    redis = Redis.from_url(settings.valkey_url, decode_responses=True)
    app.state.redis = redis

    yield
    redis.close()


app = FastAPI(
    title="NxtFlick.tv API",
    version="0.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(media.router)
app.include_router(watchlist.router)
app.include_router(recommendations.router)


@app.get('/')
def read_root():
    return {"status": "ok"}
