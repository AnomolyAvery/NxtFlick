import { EditWatchlistAction } from '#/components/media/edit-watchlist-action';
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
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/dashboard/')({
    component: RouteComponent,
});

function RouteComponent() {
    const { user } = Route.useRouteContext();

    const [page, setPage] = useState(1);
    const { data: response, refetch } = useQuery(buildWatchlistQuery(page));

    const items = response?.data;

    const average = items?.length
        ? items.reduce((sum, item) => sum + item.rating, 0) / items.length
        : null;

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
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Welcome back, {user.first_name}!
                </h1>
                <p className="mt-2 text-muted-foreground">
                    {items?.length} {items?.length === 1 ? 'title' : 'titles'}{' '}
                    on your list
                    {average !== null &&
                        ` · ${average.toFixed(1)} average rating`}
                </p>
            </div>
            <MediaList>
                <li>
                    <AddMediaTile />
                </li>
                {items?.map((item) => (
                    <MediaListItem
                        key={item.id}
                        rating={item.rating}
                        item={{
                            name: item.media.name,
                            poster_path: item.media.poster_path,
                            release_date: item.media.release_date,
                            type: item.media.type,
                        }}
                        action={
                            <EditWatchlistAction
                                itemName={item.media.name}
                                currentRating={item.rating}
                                onRemove={() =>
                                    removeFromListAsync(item.media.id)
                                }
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
        </div>
    );
}
