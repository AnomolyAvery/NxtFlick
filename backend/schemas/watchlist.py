from pydantic import BaseModel, Field
from models.media import MediaType


class AddWatchlistInput(BaseModel):
    tmdb_id: int
    media_type: MediaType
    rating: int = Field(le=10, ge=0)


class UpdateWatchlistInput(BaseModel):
    rating: int = Field(ge=0, le=10)
