import math
from typing import Annotated, List
from fastapi import Depends, HTTPException, status
from dependencies import SessionDep
from database import Session
from sqlmodel import select, func, col
from models.media import Media
from models.media_rating import MediaRating, MediaRatingWithMedia
from schemas.pagination import PaginatedResponse


class WatchlistService:
    def __init__(self, session: Session) -> None:
        self.session = session

    def list(self, user_id: int, page: int = 1, limit: int = 20) -> PaginatedResponse[MediaRatingWithMedia]:
        """
            Get a list of the user's media items on their watchlist with their rating,
            filter by page and number of entries per page. 
        """

        offset = (page - 1) * limit

        total_query = (
            select(func.count())
            .select_from(MediaRating)
            .where(MediaRating.user_id == user_id)
        )

        total = self.session.exec(total_query).one()
        rows = self.session.exec(
            select(MediaRating, Media)
            .join(Media, col(MediaRating.media_id) == col(Media.id))
            .where(MediaRating.user_id == user_id)
            .order_by(col(MediaRating.id).desc())
            .offset(offset)
            .limit(limit)
        ).all()

        total_pages = math.ceil(total / limit) if total > 0 else 0
        data: list[MediaRatingWithMedia] = []
        for rating, media in rows:
            if rating.id is None:
                raise RuntimeError(
                    "MediaRating loaded from database without ID")
            data.append(
                MediaRatingWithMedia(
                    id=rating.id,
                    rating=rating.rating,
                    media=media,
                )
            )

        return PaginatedResponse(
            data=data,
            current_page=page,
            limit=limit,
            total_pages=total_pages,
            total_results=total,
        )

    def add(
            self,
            user_id: int,
            media: Media,
            rating: int
    ) -> MediaRatingWithMedia:
        """
           Add a media item to a user's watchlist with a rating 
        """

        if user_id == 0:
            raise ValueError("user_id not provided")

        if media.id is None:
            raise ValueError("media id not provided")

        exists = self.session.exec(
            select(MediaRating).where(
                MediaRating.user_id == user_id,
                MediaRating.media_id == media.id
            )
        ).first()

        if exists is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="media has prexisting rating")

        media_rating = MediaRating(
            user_id=user_id,
            media_id=media.id,
            rating=rating,
        )

        self.session.add(media_rating)
        self.session.commit()
        self.session.refresh(media_rating)

        if media_rating.id is None:
            raise RuntimeError("MediaRating loaded from database without id")

        return MediaRatingWithMedia(
            id=media_rating.id,
            rating=media_rating.rating,
            media=media,
        )

    def update(
            self,
            user_id: int,
            media_id: int,
            rating: int
    ) -> MediaRating | None:
        """
            Update a user's existing watchlist entry with a new rating
        """
        query = select(MediaRating).where(
            col(MediaRating.user_id) == user_id,
            col(MediaRating.media_id) == media_id,
        )

        row = self.session.exec(query).first()
        if row is None:
            return None

        row.rating = rating
        self.session.add(row)
        self.session.commit()
        self.session.refresh(row)

        return row

    def remove(
            self,
            user_id: int,
            media_id: int
    ) -> None:
        """
            Delete a user's watchlist entry, allowing them to readd it in the future
        """
        media_rating = self.session.exec(
            select(MediaRating).where(
                MediaRating.user_id == user_id,
                MediaRating.media_id == media_id
            )
        ).first()

        if media_rating is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="media rating not found"
            )

        self.session.delete(media_rating)
        self.session.commit()

    def find_existing(
        self, user_id: int, items: List[tuple[str, int]]
    ) -> dict[tuple[str, int], int]:
        """
            Maps (media_type, tmdb_id) -> media.id for items already in the user's list.
        """
        if not items:
            return {}

        wanted = set(items)
        tmdb_ids = {tmdb_id for _, tmdb_id in items}

        query = (
            select(Media.type, Media.tmdb_id, Media.id)
            .join(MediaRating, col(MediaRating.media_id) == col(Media.id))
            .where(
                col(MediaRating.user_id) == user_id,
                col(Media.tmdb_id).in_(tmdb_ids),
            )
        )

        return {
            (media_type, tmdb_id): media_id
            for media_type, tmdb_id, media_id in self.session.exec(query)
            if media_id is not None and (media_type, tmdb_id) in wanted
        }


def get_watchlist_service(session: SessionDep) -> WatchlistService:
    return WatchlistService(session)


WatchlistServiceDep = Annotated[WatchlistService,
                                Depends(get_watchlist_service)]
