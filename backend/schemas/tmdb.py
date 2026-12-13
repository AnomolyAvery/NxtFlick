from typing import (
    Any,
    Annotated,
    Literal,
    cast,
)
from datetime import date
from pydantic import (
    AliasChoices,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    Field,
    field_validator
)


def _empty_to_none(v: Any) -> None:
    """
        TMDB returns "" instead of null for missing dates.
    """
    return v or None


OptionalDate = Annotated[date | None, BeforeValidator(_empty_to_none)]


class TMDBModel(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)


class TMDBMediaSearchResult(TMDBModel):
    id: int
    media_type: Literal["movie", "tv"]
    name: str = Field(validation_alias=AliasChoices(
        "title", "name"))
    overview: str = ""
    release_date: OptionalDate = Field(
        default=None,
        validation_alias=AliasChoices("release_date", "first_air_date")
    )
    poster_path: str | None = None
    backdrop_path: str | None = None
    vote_average: float = 0.0
    vote_count: int = 0
    popularity: float = 0.0
    original_language: str | None = None
    genre_ids: list[int] = []
    adult: bool = False


class TMDBSearchResponse(TMDBModel):
    page: int
    total_pages: int
    total_results: int
    results: list[TMDBMediaSearchResult] = []

    @field_validator("results", mode="before")
    @classmethod
    def drop_non_media(cls, v: Any) -> Any:
        return [
            r for r in v
            if isinstance(r, dict) and cast(dict[str, Any], r).get("media_type", "") in ("movie", "tv")
        ]


class TMDBGenre(TMDBModel):
    id: int
    name: str


class TMDBProductionCompany(TMDBModel):
    id: int
    logo_path: str | None = None
    name: str
    origin_country: str = ""


class TMDBProductionCountry(TMDBModel):
    iso_3166_1: str
    name: str


class TMDBSpokenLanguage(TMDBModel):
    english_name: str = ""
    iso_639_1: str
    name: str = ""


class TMDBNetwork(TMDBModel):
    id: int
    logo_path: str | None = None
    name: str
    origin_country: str = ""


class TMDBCollectionItem(TMDBModel):
    id: int
    name: str
    poster_path: str | None = None
    backdrop_path: str | None = None


class TMDBCastMember(TMDBModel):
    id: int
    name: str
    original_name: str | None = None
    adult: bool = False
    gender: int | None = None
    known_for_department: str | None = None
    popularity: float = 0.0
    profile_path: str | None = None
    cast_id: int | None = None
    character: str = ""
    credit_id: str | None = None
    order: int | None = None


class TMDBCrewMember(TMDBModel):
    id: int
    name: str
    original_name: str | None = None
    adult: bool = False
    gender: int | None = None
    known_for_department: str | None = None
    popularity: float = 0.0
    profile_path: str | None = None
    credit_id: str | None = None
    department: str = ""
    job: str = ""


class TMDBCredits(TMDBModel):
    """/movie/{id}/credits and /tv/{id}/credits"""
    id: int | None = None
    cast: list[TMDBCastMember] = []
    crew: list[TMDBCrewMember] = []


class TMDBAggregateRole(TMDBModel):
    credit_id: str | None = None
    character: str = ""
    episode_count: int = 0


class TMDBAggregateJob(TMDBModel):
    credit_id: str | None = None
    job: str = ""
    episode_count: int = 0


class TMDBAggregateCastMember(TMDBModel):
    id: int
    name: str
    original_name: str | None = None
    adult: bool = False
    gender: int | None = None
    known_for_department: str | None = None
    popularity: float = 0.0
    profile_path: str | None = None
    roles: list[TMDBAggregateRole] = []
    total_episode_count: int = 0
    order: int | None = None


class TMDBAggregateCrewMember(TMDBModel):
    id: int
    name: str
    original_name: str | None = None
    adult: bool = False
    gender: int | None = None
    known_for_department: str | None = None
    popularity: float = 0.0
    profile_path: str | None = None
    jobs: list[TMDBAggregateJob] = []
    department: str = ""
    total_episode_count: int = 0


class TMDBAggregateCredits(TMDBModel):
    """/tv/{id}/aggregate_credits (better than /credits for TV)"""
    id: int | None = None
    cast: list[TMDBAggregateCastMember] = []
    crew: list[TMDBAggregateCrewMember] = []


class TMDBWatchProvider(TMDBModel):
    provider_id: int
    provider_name: str
    logo_path: str | None = None
    display_priority: int | None = None


class TMDBWatchProviderRegion(TMDBModel):
    link: str | None = None
    flatrate: list[TMDBWatchProvider] = []
    rent: list[TMDBWatchProvider] = []
    buy: list[TMDBWatchProvider] = []
    free: list[TMDBWatchProvider] = []
    ads: list[TMDBWatchProvider] = []


class TMDBWatchProviders(TMDBModel):
    id: int | None = None
    # keyed by ISO 3166-1 country code, e.g. "US"
    results: dict[str, TMDBWatchProviderRegion] = {}


class TMDBEpisode(TMDBModel):
    """Used for last/next_episode_to_air, season episodes, and episode details."""
    id: int
    name: str = ""
    overview: str = ""
    vote_average: float = 0.0
    vote_count: int = 0
    air_date: OptionalDate = None
    episode_number: int
    episode_type: str | None = None
    production_code: str | None = None
    runtime: int | None = None
    season_number: int
    show_id: int | None = None
    still_path: str | None = None
    # present on season / episode details
    crew: list[TMDBCrewMember] = []
    guest_stars: list[TMDBCastMember] = []


class TMDBSeasonSummary(TMDBModel):
    """Entries in TMDBTVDetails.seasons"""
    id: int
    name: str = ""
    overview: str = ""
    air_date: OptionalDate = None
    episode_count: int = 0
    poster_path: str | None = None
    season_number: int
    vote_average: float = 0.0


class TMDBSeasonDetails(TMDBModel):
    """/tv/{id}/season/{n}"""
    id: int
    name: str = ""
    overview: str = ""
    air_date: OptionalDate = None
    poster_path: str | None = None
    season_number: int
    vote_average: float = 0.0
    episodes: list[TMDBEpisode] = []


class TMDBCreator(TMDBModel):
    """Entries in TMDBTVDetails.created_by"""
    id: int
    credit_id: str | None = None
    name: str
    original_name: str | None = None
    gender: int | None = None
    profile_path: str | None = None


class TMDBTVDetails(TMDBModel):
    id: int
    name: str
    original_name: str | None = None
    overview: str = ""
    tagline: str = ""
    homepage: str = ""
    status: str = ""
    type: str | None = None
    adult: bool = False
    in_production: bool = False
    poster_path: str | None = None
    backdrop_path: str | None = None
    first_air_date: OptionalDate = None
    last_air_date: OptionalDate = None
    created_by: list[TMDBCreator] = []
    episode_run_time: list[int] = []
    genres: list[TMDBGenre] = []
    languages: list[str] = []
    origin_country: list[str] = []
    original_language: str | None = None
    last_episode_to_air: TMDBEpisode | None = None
    next_episode_to_air: TMDBEpisode | None = None
    networks: list[TMDBNetwork] = []
    production_companies: list[TMDBProductionCompany] = []
    production_countries: list[TMDBProductionCountry] = []
    spoken_languages: list[TMDBSpokenLanguage] = []
    seasons: list[TMDBSeasonSummary] = []
    number_of_episodes: int = 0
    number_of_seasons: int = 0
    popularity: float = 0.0
    vote_average: float = 0.0
    vote_count: int = 0

    # only present when requested via append_to_response
    credits: TMDBCredits | None = None
    aggregate_credits: TMDBAggregateCredits | None = None
    watch_providers: TMDBWatchProviders | None = Field(
        default=None, alias="watch/providers"
    )


class TMDBMovieDetails(TMDBModel):
    id: int
    title: str
    original_title: str | None = None
    overview: str = ""
    tagline: str = ""
    homepage: str = ""
    status: str = ""
    adult: bool = False
    video: bool = False
    imdb_id: str | None = None
    poster_path: str | None = None
    backdrop_path: str | None = None
    belongs_to_collection: TMDBCollectionItem | None = None
    budget: int = 0
    revenue: int = 0
    runtime: int | None = None
    release_date: OptionalDate = None
    genres: list[TMDBGenre] = []
    origin_country: list[str] = []
    original_language: str | None = None
    production_companies: list[TMDBProductionCompany] = []
    production_countries: list[TMDBProductionCountry] = []
    spoken_languages: list[TMDBSpokenLanguage] = []
    popularity: float = 0.0
    vote_average: float = 0.0
    vote_count: int = 0

    # only present when requested via append_to_response
    credits: TMDBCredits | None = None
    watch_providers: TMDBWatchProviders | None = Field(
        default=None, alias="watch/providers"
    )
