from pydantic import BaseModel
from datetime import date


class MediaSearchInput(BaseModel):
    query: str


class MediaSearchResult(BaseModel):
    tmdb_id: int
    media_type: str

    name: str
    overview: str | None = None

    release_date: date | None = None

    poster_path: str | None = None
    backdrop_path: str | None = None

    vote_average: float | None = None

    watchlist_media_id: int | None = None


class MediaSearchResponse(BaseModel):
    results: list[MediaSearchResult]
    total_results: int
    total_pages: int
    page: int
