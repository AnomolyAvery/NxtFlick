from fastapi import APIRouter
from dependencies import CurrentUser
from schemas.recommendations import RecommendationsResponse, WatchlistSeed
from services.recommendations import RecommendationServiceDep
from services.watchlist import WatchlistServiceDep

router = APIRouter(
    tags=["recommendations"],
    prefix="/v1/recommendations"
)


@router.get("/weekly", response_model=RecommendationsResponse)
def get_weekly_recommendations(user: CurrentUser, service: RecommendationServiceDep, watchlist_svc: WatchlistServiceDep):
    if user.id is None:
        raise RuntimeError("CurrentUser id is missing")

    watchlist: list[WatchlistSeed] = [WatchlistSeed.model_validate({
        "media_type": item.media.type,
        "tmdb_id": item.media.tmdb_id,
        "rating": item.rating,
    })
        for item in watchlist_svc.list(user.id, limit=100).data]
    response = service.weekly(user.id, watchlist)

    return response
