import random
from collections import Counter
from datetime import date
from typing import Annotated

import httpx
from fastapi import Depends
from pydantic import ValidationError
from redis import Redis

from dependencies import RedisDep
from schemas.recommendations import RecommendationsResponse, WatchlistSeed
from schemas.tmdb import TMDBMediaSearchResult
from services.tmdb import TMDBService, TMDBServiceDep

MIN_WATCHLIST_ITEMS = 10
MIN_SEED_RATING = 4
NUM_SEEDS = 6
MAX_RESULTS = 20
MIN_VOTE_COUNT = 50
CACHE_TTL = 604800  # 7 days


class RecommendationService:
    def __init__(self, tmdb: TMDBService, redis: Redis) -> None:
        self.tmdb = tmdb
        self.redis = redis

    def weekly(self, user_id: int, watchlist: list[WatchlistSeed]) -> RecommendationsResponse:
        """
            Generate a weekly recomendation list 
            for the user based off of their watchlist
        """

        week = self._current_week()
        cache_key = f"recommendations:v2:{user_id}:{week}"

        cached = self.redis.get(cache_key)
        if cached is not None:  # respond with pregenerated list until cache expires
            return RecommendationsResponse.model_validate_json(cached)

        if len(watchlist) >= MIN_WATCHLIST_ITEMS:
            results = self._personalized(user_id, week, watchlist)
            if results:
                response = RecommendationsResponse(
                    source="personalized", week=week, results=results
                )

                # Cache the generation, so subsequent requests don't regenerate list
                self.redis.setex(cache_key, CACHE_TTL,
                                 response.model_dump_json())
                return response

        return RecommendationsResponse(
            source="trending", week=week, results=self._trending()
        )

    # Internals

    @staticmethod
    def _current_week() -> str:
        iso = date.today().isocalendar()
        return f"{iso.year}-W{iso.week:02d}"

    @staticmethod
    def _is_useable(item: TMDBMediaSearchResult) -> bool:
        return bool(item.poster_path) and item.vote_count >= MIN_VOTE_COUNT

    def _personalized(
        self, user_id: int, week: str, watchlist: list[WatchlistSeed]
    ) -> list[TMDBMediaSearchResult]:
        liked = [w for w in watchlist if w.rating >= MIN_SEED_RATING]

        rng = random.Random(f"{user_id}-{week}")
        seeds = rng.sample(liked, min(NUM_SEEDS, len(liked)))

        owned = {(w.media_type, w.tmdb_id) for w in watchlist}
        counts: Counter[tuple[str, int]] = Counter()
        items: dict[tuple[str, int], TMDBMediaSearchResult] = {}

        for seed in seeds:
            try:
                response = self.tmdb.get_recommendations(
                    seed.media_type, seed.tmdb_id)
            except (httpx.HTTPError, ValidationError):
                continue

            for item in response.results:
                key = (item.media_type, item.id)
                if key in owned or not self._is_useable(item):
                    continue
                counts[key] += 1  # +1 for every seed that recommends it
                items[key] = item

        # Most-recommended first, TMDB rating breaks ties
        ranked = sorted(
            items,
            key=lambda k: (counts[k], items[k].vote_average),
            reverse=True,
        )

        return [items[k] for k in ranked[:MAX_RESULTS]]

    def _trending(self) -> list[TMDBMediaSearchResult]:
        try:
            response = self.tmdb.get_trending("week")
        except (httpx.HTTPError, ValidationError):
            return []
        return [r for r in response.results if self._is_useable(r)][:MAX_RESULTS]


def get_recommendation_service(tmdb: TMDBServiceDep, redis: RedisDep) -> RecommendationService:
    return RecommendationService(tmdb=tmdb, redis=redis)


RecommendationServiceDep = Annotated[
    RecommendationService, Depends(get_recommendation_service)
]
