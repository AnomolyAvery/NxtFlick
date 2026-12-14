import { MediaList, MediaListItem } from '../media/media-list';
import { recommendationsQueryOptions } from '#/lib/api/recommendations';
import {
    addToWatchlistMutationOptions,
    removeFromWatchlistMutationOptions,
    updateWatchlistRatingMutationOptions,
    type WatchlistItem,
} from '#/lib/api/watchlist';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { EditWatchlistAction } from '../media/edit-watchlist-action';
import { AddWithRatingAction } from '../media/add-with-rating-action';

type MyRecommendationsProps = {
    watchlist: WatchlistItem[];
    onWatchlistChange: () => Promise<unknown>;
};
export function MyRecommendations({
    watchlist,
    onWatchlistChange,
}: MyRecommendationsProps) {
    const { data } = useQuery({
        ...recommendationsQueryOptions,
    });

    const { mutateAsync: addToListAsync } = useMutation({
        ...addToWatchlistMutationOptions,
        onSuccess: async ({ media }) => {
            toast.success(`${media.name} has been added to your watch list!`);
            await onWatchlistChange();
        },
        onError: (err) =>
            toast.error('Oops! Failed to add to your watch list...', {
                description: err.message,
            }),
    });

    const { mutateAsync: removeFromListAsync } = useMutation({
        ...removeFromWatchlistMutationOptions,
        onSuccess: async () => {
            toast.success('Removed from your watch list!');
            await onWatchlistChange();
        },
        onError: (err) =>
            toast.error('Oops! Failed to remove from your watch list...', {
                description: err.message,
            }),
    });

    const { mutateAsync: updateRatingAsync } = useMutation({
        ...updateWatchlistRatingMutationOptions,
        onSuccess: onWatchlistChange,
        onError: (err) =>
            toast.error('Oops! Failed to update rating...', {
                description: err.message,
            }),
    });

    const items = data?.results;

    const watchlistByTmdbId = new Map(
        watchlist.map((item) => [
            `${item.media.type}_${item.media.tmdb_id}`,
            item,
        ]),
    );

    return (
        <MediaList>
            {items?.map((item) => {
                const watchlistItem = watchlistByTmdbId.get(
                    `${item.media_type}_${item.id}`,
                );

                return (
                    <MediaListItem
                        key={`${item.media_type}_${item.id}`}
                        item={{
                            name: item.name,
                            poster_path: item.poster_path,
                            release_date: item.release_date,
                            type: item.media_type,
                        }}
                        rating={item.vote_average}
                        action={
                            watchlistItem ? (
                                <EditWatchlistAction
                                    itemName={item.name}
                                    currentRating={watchlistItem.rating}
                                    onRemove={() =>
                                        removeFromListAsync(
                                            watchlistItem.media.id,
                                        )
                                    }
                                    onSave={(rating) =>
                                        updateRatingAsync({
                                            mediaId: watchlistItem.media.id,
                                            rating,
                                        })
                                    }
                                />
                            ) : (
                                <AddWithRatingAction
                                    itemName={item.name}
                                    onSubmit={async (rating) => {
                                        if (item.id) {
                                            await addToListAsync({
                                                media_type: item.media_type,
                                                rating,
                                                tmdb_id: item.id,
                                            });
                                        }
                                    }}
                                />
                            )
                        }
                    />
                );
            })}
        </MediaList>
    );
}
