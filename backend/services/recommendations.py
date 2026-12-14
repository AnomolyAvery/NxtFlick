from typing import (
    Annotated
)
from collections import defaultdict
from pydantic import ValidationError
from fastapi import Depends
from services.tmdb import TMDBService, TMDBServiceDep
from schemas.recommendations import RecommendationsResponse, WatchlistKey
from schemas.tmdb import TMDBMediaSearchResult
from datetime import date
from concurrent.futures import ThreadPoolExecutor
import random
import httpx

MIN_WATCHLIST_ITEMS = 5
RECENT_SEEDS = 3
SAMPLED_SEEDS = 3
MAX_RESULTS = 20
MIN_VOTE_COUNT = 50
RRF_K = 10

Candidate = tuple[int, TMDBMediaSearchResult]


class RecommendationService:
    def __init__(self, tmdb: TMDBService) -> None:
        self.tmdb = tmdb

    def weekly(
            self,
            user_id: int,
            watchlist: list[WatchlistKey]
    ) -> RecommendationsResponse:
        week = self.current_week()

        if len(watchlist) >= MIN_WATCHLIST_ITEMS:
            rng = random.Random(f"{user_id}-{week}")
            results = self._personalized(watchlist, rng)
            if results:
                return RecommendationsResponse(
                    source="personalized",
                    week=week,
                    results=results
                )

        return RecommendationsResponse(
            source="trending",
            week=week,
            results=self._trending(),
        )

    # Internals

    @staticmethod
    def current_week(today: date | None = None) -> str:
        iso = (today or date.today()).isocalendar()
        return f"{iso.year}-W{iso.week:02d}"

    @staticmethod
    def _is_useable(item: TMDBMediaSearchResult) -> bool:
        return bool(item.poster_path) and item.vote_count >= MIN_VOTE_COUNT

    @staticmethod
    def _pick_seeds(watchlist: list[WatchlistKey], rng: random.Random) -> list[WatchlistKey]:
        recent = watchlist[:RECENT_SEEDS]
        rest = watchlist[RECENT_SEEDS:]

        sampled = rng.sample(rest, min(SAMPLED_SEEDS, len(rest)))
        return recent + sampled

    def _fetch_candidates(self, seed: WatchlistKey) -> list[Candidate]:
        media_type, tmdb_id = seed
        try:
            response = self.tmdb.get_recommendations(media_type, tmdb_id)
        except (httpx.HTTPError, ValidationError):
            return []

        return [
            (rank, r) for rank, r in enumerate(response.results) if self._is_useable(r)
        ]

    def _personalized(self, watchlist: list[WatchlistKey], rng: random.Random) -> list[TMDBMediaSearchResult]:
        seeds = self._pick_seeds(watchlist, rng)
        owned = set(watchlist)

        with ThreadPoolExecutor(max_workers=len(seeds)) as pool:
            responses = list(pool.map(self._fetch_candidates, seeds))

        scores: dict[tuple[str, int], float] = defaultdict(float)
        items: dict[tuple[str, int], TMDBMediaSearchResult] = {}

        for candidates in responses:
            for rank, item in candidates:
                key = (item.media_type, item.id)
                if key in owned:
                    continue

                scores[key] += 1 / (RRF_K + rank)
                items[key] = item

        ranked = sorted(items, key=lambda k: (
            scores[k], items[k].vote_average), reverse=True)
        return [items[k] for k in ranked[:MAX_RESULTS]]

    def _trending(self) -> list[TMDBMediaSearchResult]:
        try:
            response = self.tmdb.get_trending("week")
        except (httpx.HTTPError, ValidationError):
            return []

        return [r for r in response.results if self._is_useable(r)][:MAX_RESULTS]


def get_recommendation_service(tmdb: TMDBServiceDep) -> RecommendationService:
    return RecommendationService(tmdb=tmdb)


RecommendationServiceDep = Annotated[RecommendationService, Depends(
    get_recommendation_service)]
