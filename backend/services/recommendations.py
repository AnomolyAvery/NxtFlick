from typing import (
    Annotated
)
from collections import defaultdict
from pydantic import ValidationError
from fastapi import Depends
from services.tmdb import TMDBService, TMDBServiceDep
from schemas.recommendations import RecommendationsResponse, WatchlistSeed
from schemas.tmdb import TMDBMediaSearchResult
from datetime import date
from concurrent.futures import ThreadPoolExecutor
from dependencies import RedisDep
from redis import Redis
import random
import httpx

MIN_WATCHLIST_ITEMS = 10
RECENT_SEEDS = 2
SAMPLED_SEEDS = 5
MAX_RESULTS = 20
MIN_VOTE_COUNT = 50
MIN_SEED_RATING = 4
RRF_K = 10
RECOMMENDATIONS_TTL = 604800

Candidate = tuple[int, TMDBMediaSearchResult]


class RecommendationService:
    def __init__(self, tmdb: TMDBService, redis: Redis) -> None:
        self.tmdb = tmdb
        self.redis = redis

    def weekly(
        self,
        user_id: int,
        watchlist: list[WatchlistSeed],
    ) -> RecommendationsResponse:
        week = self.current_week()
        cache_key = self._cache_key(user_id, week)

        cached = self.redis.get(cache_key)

        if cached is not None:
            try:
                return RecommendationsResponse.model_validate_json(cached)
            except ValidationError:
                self.redis.delete(cache_key)

        if len(watchlist) < MIN_WATCHLIST_ITEMS:
            return RecommendationsResponse(
                source="trending",
                week=week,
                results=self._trending(),
            )

        rng = random.Random(f"{user_id}-{week}")
        results = self._personalized(watchlist, rng)

        if not results:
            return RecommendationsResponse(
                source="trending",
                week=week,
                results=self._trending(),
            )

        response = RecommendationsResponse(
            source="personalized",
            week=week,
            results=results,
        )

        self.redis.setex(
            cache_key,
            RECOMMENDATIONS_TTL,
            response.model_dump_json(),
        )

        return response

    # Internals

    @staticmethod
    def current_week(today: date | None = None) -> str:
        iso = (today or date.today()).isocalendar()
        return f"{iso.year}-W{iso.week:02d}"

    @staticmethod
    def _is_useable(item: TMDBMediaSearchResult) -> bool:
        return bool(item.poster_path) and item.vote_count >= MIN_VOTE_COUNT

    @staticmethod
    def _pick_seeds(watchlist: list[WatchlistSeed], rng: random.Random) -> list[WatchlistSeed]:
        eligble = [
            item for item in watchlist
            if item.rating >= MIN_SEED_RATING
        ]
        recent = eligble[:RECENT_SEEDS]
        recent_ids = {(item.media_type, item.tmdb_id) for item in recent}

        remaining = [
            item for item in eligble
            if (item.media_type, item.tmdb_id) not in recent_ids
        ]

        sampled: list[WatchlistSeed] = []
        for _ in range(min(SAMPLED_SEEDS, len(remaining))):
            weights = [item.rating - 3 for item in remaining]
            selected = rng.choices(remaining, weights=weights, k=1)[0]

            sampled.append(selected)
            remaining.remove(selected)

        return recent + sampled

    @staticmethod
    def _cache_key(user_id: int, week: str) -> str:
        return f"recommendations:v1:{user_id}:{week}"

    def _fetch_candidates(self, seed: WatchlistSeed) -> list[Candidate]:
        try:
            response = self.tmdb.get_recommendations(
                seed.media_type, seed.tmdb_id)
        except (httpx.HTTPError, ValidationError):
            return []

        return [
            (rank, r) for rank, r in enumerate(response.results) if self._is_useable(r)
        ]

    def _personalized(self, watchlist: list[WatchlistSeed], rng: random.Random) -> list[TMDBMediaSearchResult]:
        seeds = self._pick_seeds(watchlist, rng)

        owned = {
            (item.media_type, item.tmdb_id)
            for item in watchlist
        }

        with ThreadPoolExecutor(max_workers=len(seeds)) as pool:
            responses = list(pool.map(self._fetch_candidates, seeds))

        scores: dict[tuple[str, int], float] = defaultdict(float)
        items: dict[tuple[str, int], TMDBMediaSearchResult] = {}

        for seed, candidates in zip(seeds, responses):
            seed_weight = seed.rating / 10

            for rank, item in candidates:
                key = (item.media_type, item.id)

                if key in owned:
                    continue

                scores[key] += seed_weight / (RRF_K + rank)
                items[key] = item

        ranked = sorted(
            items,
            key=lambda k: (scores[k], items[k].vote_average),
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


RecommendationServiceDep = Annotated[RecommendationService, Depends(
    get_recommendation_service)]
