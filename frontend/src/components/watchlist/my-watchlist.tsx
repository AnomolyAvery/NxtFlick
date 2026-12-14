import {
    AddMediaTile,
    MediaList,
    MediaListItem,
} from '#/components/media/media-list';
import {
    buildWatchlistQuery,
    removeFromWatchlistMutationOptions,
    updateWatchlistRatingMutationOptions,
} from '#/lib/api/watchlist';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { EditWatchlistAction } from '../media/edit-watchlist-action';

type MyWatchlistProps = {
    page: number;
};

export function MyWatchlist({ page = 1 }: MyWatchlistProps) {
    const { data: results, refetch } = useQuery({
        ...buildWatchlistQuery(page),
    });

    const { mutateAsync: updateRatingAsync } = useMutation({
        ...updateWatchlistRatingMutationOptions,
        onSuccess: () => refetch(),
        onError: (err) =>
            toast.error('Oops! Failed to update rating...', {
                description: err.message,
            }),
    });

    const { mutateAsync: removeFromListAsync } = useMutation({
        ...removeFromWatchlistMutationOptions,
        onSuccess: () => refetch(),
    });

    return (
        <MediaList>
            <li>
                <AddMediaTile />
            </li>
            {results?.data.map((item) => (
                <MediaListItem
                    key={item.id}
                    rating={item.rating}
                    item={{
                        name: item.media.name,
                        poster_path: item.media.poster_path,
                        release_date: item.media.release_date,
                        type: item.media.type,
                        overview: item.media.overview,
                    }}
                    action={
                        <EditWatchlistAction
                            itemName={item.media.name}
                            itemOverview={item.media.overview}
                            currentRating={item.rating}
                            onRemove={() => removeFromListAsync(item.media.id)}
                            onSave={(rating) =>
                                updateRatingAsync({
                                    mediaId: item.media.id,
                                    rating,
                                })
                            }
                        />
                    }
                />
            ))}
        </MediaList>
    );
}
