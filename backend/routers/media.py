from fastapi import APIRouter, Query
from dependencies import CurrentUser
from schemas.media import MediaSearchInput, MediaSearchResponse, MediaSearchResult
from services.tmdb import TMDBServiceDep
from services.watchlist import WatchlistServiceDep

router = APIRouter(
    tags=["media"],
    prefix="/v1/media"
)


@router.post("/search", response_model=MediaSearchResponse)
def search_media(
    body: MediaSearchInput,
    tmdb: TMDBServiceDep,
    current_user: CurrentUser,
    list_service: WatchlistServiceDep,
    page: int = Query(default=1),
):
    if current_user.id is None:
        raise RuntimeError("CurrentUser id is missing")

    data = tmdb.search(body.query, page)

    existing = list_service.find_existing(
        current_user.id, [(x.media_type, x.id) for x in data.results])

    return MediaSearchResponse.model_validate({
        "page": data.page,
        "total_pages": data.total_pages,
        "results": [MediaSearchResult.model_validate({
            "tmdb_id": x.id,
            "media_type": x.media_type,
            "name": x.name,
            "overview": x.overview,
            "release_date": x.release_date,
            "poster_path": x.poster_path,
            "backdrop_path": x.backdrop_path,
            "vote_average": x.vote_average,
            "watchlist_media_id": existing.get((x.media_type, x.id))
        }) for x in data.results],
        "total_results": data.total_results,
    })
