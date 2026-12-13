from fastapi import APIRouter, HTTPException, status
from services.media import MediaServiceDep
from services.watchlist import WatchlistServiceDep
from schemas.watchlist import AddWatchlistInput, UpdateWatchlistInput
from schemas.pagination import PaginatedResponse
from models.media_rating import MediaRatingWithMedia, MediaRating
from dependencies import CurrentUser

router = APIRouter(
    tags=["watchlist"],
    prefix="/v1/watchlist"
)


@router.post("", response_model=MediaRatingWithMedia)
def add_media(
    body: AddWatchlistInput,
    current_user: CurrentUser,
    media_svc: MediaServiceDep,
    watchlist_svc: WatchlistServiceDep
):
    found_media = media_svc.get_by_tmdb_id(body.media_type, body.tmdb_id)

    if found_media is None:
        found_media = media_svc.create_media(
            media_type=body.media_type,
            tmdb_id=body.tmdb_id,
        )

    media_rating = watchlist_svc.add(
        user_id=current_user.id if current_user.id is not None else 0,
        media=found_media,
        rating=body.rating,
    )

    return media_rating


@router.delete("/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_media(
    media_id: int,
    user: CurrentUser,
    service: WatchlistServiceDep
):
    if user.id is None:
        raise RuntimeError("User provided without ID")
    service.remove(user.id, media_id)


@router.put("/{media_id}", response_model=MediaRating)
def update_media(
    media_id: int,
    body: UpdateWatchlistInput,
    current_user: CurrentUser,
    service: WatchlistServiceDep
):
    if current_user.id is None:
        raise RuntimeError("CurrentUser id is missing")

    updated = service.update(current_user.id, media_id, body.rating)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Not in your watchlist",
        )
    return updated


@router.get("", response_model=PaginatedResponse[MediaRatingWithMedia])
def list_media(current_user: CurrentUser, service: WatchlistServiceDep):
    return service.list(
        user_id=current_user.id if current_user.id is not None else 0,
    )
