from sqlmodel import SQLModel, UniqueConstraint, Field
from .media import Media


class MediaRatingBase(SQLModel):
    media_id: int = Field(index=True, foreign_key="media.id")
    user_id: int = Field(index=True, foreign_key="user.id")

    rating: int = Field(ge=0, le=10)


class MediaRating(MediaRatingBase, table=True):
    __table_args__ = (
        UniqueConstraint("user_id", "media_id"),
    )

    id: int | None = Field(default=None, primary_key=True)


class MediaRatingWithMedia(SQLModel):
    id: int
    rating: int
    media: Media
