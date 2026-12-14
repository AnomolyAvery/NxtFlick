from typing import Annotated
from fastapi import HTTPException, Depends, status
from sqlmodel import Session, select
from datetime import datetime, timedelta, UTC
from models.media import Media, MediaType
from httpx import HTTPStatusError
from dependencies import SessionDep
from .tmdb import TMDBService, TMDBServiceDep


class MediaService:
    def __init__(self, session: Session, tmdb: TMDBService) -> None:
        self.session = session
        self.tmdb = tmdb

    def get_by_tmdb_id(
            self,
            type: MediaType,
            tmdb_id: int
    ) -> Media | None:
        """
            Find a media entry by it's TMDB type & ID
        """
        media = self.session.exec(
            select(Media).where(Media.tmdb_id == tmdb_id, Media.type == type)
        ).first()

        return media

    def create_media(self, media_type: MediaType | str, tmdb_id: int) -> Media:
        """
            Create a new media item by fetching
            it's details from TMDB api via type and ID
        """
        match media_type:
            case "tv":
                return self._create_tv(tmdb_id)
            case "movie":
                return self._create_movie(tmdb_id)
            case _:
                raise ValueError(
                    f"Unsupported media type: {media_type}"
                )

    def _create_tv(
            self,
            tmdb_id: int
    ) -> Media:
        try:
            details = self.tmdb.get_tv_details(tmdb_id)
        except HTTPStatusError:
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR,
                                detail=f"Failed to fetch TMDB TV details for {tmdb_id}")

        media = Media(
            tmdb_id=tmdb_id,
            type="tv",
            name=details.name,
            overview=details.overview,
            poster_path=details.poster_path,
            backdrop_path=details.backdrop_path,
            release_date=details.first_air_date,
            metadata_fetched_at=datetime.now(UTC),
            metadata_expires_at=datetime.now(UTC) + timedelta(days=7),
        )

        self.session.add(media)
        self.session.commit()
        self.session.refresh(media)

        return media

    def _create_movie(
            self,
            tmdb_id: int
    ) -> Media:
        try:
            details = self.tmdb.get_movie_details(tmdb_id)
        except HTTPStatusError:
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR,
                                detail=f"Failed to fetch TMDB Movie details for {tmdb_id}")

        media = Media(
            tmdb_id=tmdb_id,
            type="movie",
            name=details.title,
            overview=details.overview,
            poster_path=details.poster_path,
            backdrop_path=details.backdrop_path,
            release_date=details.release_date,
            metadata_fetched_at=datetime.now(UTC),
            metadata_expires_at=datetime.now(UTC) + timedelta(days=7),
        )

        self.session.add(media)
        self.session.commit()
        self.session.refresh(media)

        return media


def get_media_service(
    session: SessionDep,
    tmdb: TMDBServiceDep,
) -> MediaService:
    return MediaService(session, tmdb)


MediaServiceDep = Annotated[MediaService, Depends(get_media_service)]
