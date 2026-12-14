from typing import Literal
from pydantic import BaseModel
from models.media import MediaType
from schemas.tmdb import TMDBMediaSearchResult

WatchlistKey = tuple[MediaType, int]


class RecommendationsResponse(BaseModel):
    source: Literal["personalized", "trending"]
    week: str
    results: list[TMDBMediaSearchResult]
