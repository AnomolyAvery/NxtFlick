
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, users, media, watchlist
from config import settings


app = FastAPI(
    title="NxtFlick.tv API",
    version="0.1.0",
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


@app.get('/')
def read_root():
    return {"status": "ok"}
