import httpx
from typing import (
    Any,
    Annotated,
    Literal,
    TypeVar
)
from collections.abc import Iterator, Mapping
from fastapi import Depends
from pydantic import BaseModel
from schemas.tmdb import TMDBSearchResponse, TMDBTVDetails, TMDBMovieDetails, TMDBCredits, TMDBAggregateCredits, TMDBWatchProviders
from dependencies import RedisDep
from config import settings
from redis import Redis
import hashlib
import json

T = TypeVar("T", bound=BaseModel)

Params = Mapping[str, str | int | bool] | None


TTL_SEARCH = 300
TTL_TRENDING = 300
TTL_RECOMMENDATIONS = 1800

TTL_MEDIA_DETAILS = 3600
TTL_WATCH_PROVIDERS = 3600

TTL_CREDITS = 21600


class TMDBService:
    BASE_URL = "https://api.themoviedb.org/3"

    def __init__(self, access_token: str, redis: Redis) -> None:
        self.redis = redis
        self.client = httpx.Client(
            base_url=self.BASE_URL,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json"
            },
            timeout=10.0,
        )

    def search(self, query: str, page: int = 1) -> TMDBSearchResponse:
        return self._cached_get(
            "/search/multi",
            TMDBSearchResponse,
            params={"query": query, "page": page, "include_adult": False},
            ttl=TTL_SEARCH
        )

    def get_trending(self, window: Literal["day", "week"] = "week") -> TMDBSearchResponse:
        return self._cached_get(
            f"/trending/all/{window}", TMDBSearchResponse,
            ttl=TTL_TRENDING
        )

    def get_recommendations(self, media_type: Literal['movie', 'tv'], tmdb_id: int, page: int = 1) -> TMDBSearchResponse:
        data = self._cached_get_json(
            f"/{media_type}/{tmdb_id}/recommendations", {"page": page},
            ttl=1800
        )

        for r in data.get("results", []):
            r["media_type"] = media_type

        return TMDBSearchResponse.model_validate(data)

    def get_movie_details(
        self,
        tmdb_id: int,
        append: list[str] | None = None
    ) -> TMDBMovieDetails:
        return self._cached_get(
            f"/movie/{tmdb_id}",
            TMDBMovieDetails,
            self._append(append),
            ttl=TTL_MEDIA_DETAILS
        )

    def get_tv_details(
            self,
            tmdb_id: int,
            append: list[str] | None = None
    ) -> TMDBTVDetails:
        return self._cached_get(
            f"/tv/{tmdb_id}",
            TMDBTVDetails,
            self._append(append),
            ttl=TTL_MEDIA_DETAILS
        )

    def get_movie_credits(self, tmdb_id: int) -> TMDBCredits:
        return self._cached_get(
            f"/movie/{tmdb_id}/credits",
            TMDBCredits,
            ttl=TTL_CREDITS
        )

    def get_tv_aggregate_credits(self, tmdb_id: int) -> TMDBAggregateCredits:
        return self._cached_get(
            f"/tv/{tmdb_id}/aggregate_credits",
            TMDBAggregateCredits,
            ttl=TTL_CREDITS
        )

    def get_movie_watch_providers(self, tmdb_id: int) -> TMDBWatchProviders:
        return self._cached_get(
            f"/movie/{tmdb_id}/watch/providers",
            TMDBWatchProviders,
            ttl=TTL_WATCH_PROVIDERS
        )

    def get_tv_watch_providers(self, tmdb_id: int) -> TMDBWatchProviders:
        return self._cached_get(
            f"/tv/{tmdb_id}/watch/providers",
            TMDBWatchProviders,
            ttl=TTL_WATCH_PROVIDERS
        )

    def _get_json(self, path: str, params: Params = None) -> dict[str, Any]:
        response = self.client.get(path, params=params)
        response.raise_for_status()
        return response.json()

    def _get(self, path: str, model: type[T], params: Params = None) -> T:
        return model.model_validate(self._get_json(path, params))

    def _cache_key(self, path: str, params: Params = None) -> str:
        payload = json.dumps(
            {"path": path, "params": params or {}},
            sort_keys=True
        )

        digest = hashlib.sha256(payload.encode()).hexdigest()
        return f"tmdb:v1:{digest}"

    def _cached_get_json(self, path: str, params: Params = None, ttl: int = 3600) -> dict[str, Any]:
        cache_key = self._cache_key(path, params)
        cached = self.redis.get(cache_key)

        if cached is not None:
            return json.loads(cached)

        data = self._get_json(path, params)
        self.redis.setex(
            cache_key,
            ttl,
            json.dumps(data)
        )

        return data

    def _cached_get(self, path: str, model: type[T], params: Params = None, ttl: int = 3600) -> T:
        data = self._cached_get_json(path, params, ttl)
        return model.model_validate(data)

    @staticmethod
    def _append(append: list[str] | None) -> dict[str, str] | None:
        """
            Append extra models in response in one request
        """
        return {"append_to_response": ",".join(append)} if append else None

    def close(self) -> None:
        self.client.close()


def get_tmdb_service(redis: RedisDep) -> Iterator[TMDBService]:
    service = TMDBService(access_token=settings.tmdb_api_key, redis=redis)
    try:
        yield service
    finally:
        service.close()


TMDBServiceDep = Annotated[TMDBService, Depends(get_tmdb_service)]
