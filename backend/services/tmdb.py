import httpx
from typing import (
    Annotated,
    TypeVar
)
from collections.abc import Iterator, Mapping
from fastapi import Depends
from pydantic import BaseModel
from schemas.tmdb import TMDBSearchResponse, TMDBTVDetails, TMDBMovieDetails, TMDBCredits, TMDBAggregateCredits, TMDBWatchProviders
from config import settings

T = TypeVar("T", bound=BaseModel)


class TMDBService:
    BASE_URL = "https://api.themoviedb.org/3"

    def __init__(self, access_token: str) -> None:
        self.client = httpx.Client(
            base_url=self.BASE_URL,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json"
            },
            timeout=10.0,
        )

    def search(self, query: str, page: int = 1) -> TMDBSearchResponse:
        return self._get(
            "/search/multi",
            TMDBSearchResponse,
            params={"query": query, "page": page, "include_adult": False}
        )

    def get_movie_details(
        self,
        tmdb_id: int,
        append: list[str] | None = None
    ) -> TMDBMovieDetails:
        return self._get(
            f"/movie/{tmdb_id}",
            TMDBMovieDetails,
            self._append(append)
        )

    def get_tv_details(
            self,
            tmdb_id: int,
            append: list[str] | None = None
    ):
        return self._get(
            f"/tv/{tmdb_id}",
            TMDBTVDetails,
            self._append(append)
        )

    def get_movie_credits(self, tmdb_id: int) -> TMDBCredits:
        return self._get(
            f"/movie/{tmdb_id}/credits",
            TMDBCredits
        )

    def get_tv_aggregate_credits(self, tmdb_id: int) -> TMDBAggregateCredits:
        return self._get(
            f"/tv/{tmdb_id}/aggregate_credits",
            TMDBAggregateCredits,
        )

    def get_movie_watch_providers(self, tmdb_id: int) -> TMDBWatchProviders:
        return self._get(
            f"/movie/{tmdb_id}/watch/providers",
            TMDBWatchProviders
        )

    def get_tv_watch_providers(self, tmdb_id: int) -> TMDBWatchProviders:
        return self._get(
            f"/tv/{tmdb_id}/watch/providers",
            TMDBWatchProviders
        )

    def _get(self, path: str, model: type[T], params: Mapping[str, str | int | bool] | None = None) -> T:
        response = self.client.get(path, params=params)
        response.raise_for_status()
        return model.model_validate(response.json())

    @staticmethod
    def _append(append: list[str] | None) -> dict[str, str] | None:
        """
            Append extra models in response in one request
        """
        return {"append_to_response": ",".join(append)} if append else None

    def close(self) -> None:
        self.client.close()


def get_tmdb_service() -> Iterator[TMDBService]:
    service = TMDBService(access_token=settings.tmdb_api_key)
    try:
        yield service
    finally:
        service.close()


TMDBServiceDep = Annotated[TMDBService, Depends(get_tmdb_service)]
