from typing import Literal
from pydantic import BaseModel
from models.media import MediaType
from schemas.tmdb import TMDBMediaSearchResult


class WatchlistSeed(BaseModel):
    media_type: MediaType
    tmdb_id: int
    rating: int


class RecommendationsResponse(BaseModel):
    source: Literal["personalized", "trending"]
    week: str
    results: list[TMDBMediaSearchResult]
