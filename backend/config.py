from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import (
    Literal
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    valkey_url: str
    secret_key: str
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    tmdb_api_key: str

    cookie_secure: bool = False
    cookie_mode: Literal["lax", "strict", "none"] = "lax"
    frontend_origin: str = "http://localhost:3000"


settings = Settings()
