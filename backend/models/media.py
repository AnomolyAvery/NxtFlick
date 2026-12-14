from typing import (
    Literal
)
from datetime import datetime, date, UTC
from sqlmodel import SQLModel, Field, Column, String

MediaType = Literal["movie", "tv"]


class MediaBase(SQLModel):
    tmdb_id: int = Field(index=True)
    type: MediaType = Field(sa_column=Column(
        String, index=True, nullable=False))

    name: str
    overview: str | None = None
    release_date: date | None = None
    poster_path: str | None = None
    backdrop_path: str | None = None

    metadata_fetched_at: datetime | None = None
    metadata_expires_at: datetime | None = None

    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(UTC))


class Media(MediaBase, table=True):
    id: int | None = Field(default=None, primary_key=True)
