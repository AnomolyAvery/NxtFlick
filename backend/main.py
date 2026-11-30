from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, users
from config import settings

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)


@app.get('/')
def read_root():
    return {"status": "ok"}
