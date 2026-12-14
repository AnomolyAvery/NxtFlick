import { AddWithRatingAction } from '#/components/media/add-with-rating-action';
import {
    MediaItemAction,
    MediaList,
    MediaListItem,
} from '#/components/media/media-list';
import { buttonVariants } from '#/components/ui/button';
import {
    searchMediaMutationOptions,
    searchMediaSchema,
    type MediaSearchItem,
} from '#/lib/api/media';
import { addToWatchlistMutationOptions } from '#/lib/api/watchlist';
import { useAppForm } from '#/lib/forms';
import { ArrowLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useMutation } from '@tanstack/react-query';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated/dashboard/search')({
    component: RouteComponent,
});

function RouteComponent() {
    const [results, setResults] = useState<MediaSearchItem[]>([]);
    const [page, setPage] = useState(1);
    const [maxPages, setMaxPages] = useState(0);
    const [resultCount, setResultCount] = useState(0);

    const { mutateAsync: searchAsync } = useMutation({
        ...searchMediaMutationOptions,
    });

    const navigate = useNavigate();
    const { mutateAsync: addToListAsync } = useMutation({
        ...addToWatchlistMutationOptions,
        onSuccess: async ({ media }) => {
            toast.success(`${media.name} has been added to your watch list!`);
            await navigate({ to: '/dashboard' });
        },
        onError: (err) =>
            toast.error('Oops! An error occurred...', {
                description: err.message,
            }),
    });

    const form = useAppForm({
        defaultValues: {
            query: '',
        },
        validators: {
            onSubmit: searchMediaSchema,
        },
        onSubmit: async ({ value }) => {
            const response = await searchAsync({
                query: value.query,
            });

            setResults(response.results);
            setPage(response.page);
            setMaxPages(response.total_pages);
            setResultCount(response.total_results);
        },
    });

    return (
        <div className="space-y-6">
            <Link
                to="/dashboard"
                className={buttonVariants({ variant: 'ghost' })}
            >
                <HugeiconsIcon icon={ArrowLeftIcon} />
                Go Back
            </Link>

            <form
                className="flex items-center gap-x-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    void form.handleSubmit();
                }}
            >
                <form.AppField name="query">
                    {(field) => (
                        <field.TextField
                            type="text"
                            placeholder="Search for a movie or tv series..."
                        />
                    )}
                </form.AppField>
                <form.AppForm>
                    <form.SubmitButton label="Search" />
                </form.AppForm>
            </form>

            <MediaList>
                {results.map((item) => (
                    <MediaListItem
                        key={`${item.media_type}-${item.tmdb_id}`}
                        item={{
                            name: item.name,
                            poster_path: item.poster_path,
                            release_date: item.release_date,
                            type: item.media_type,
                        }}
                        rating={item.vote_average}
                        action={
                            item.watchlist_media_id ? (
                                <MediaItemAction
                                    intent="added"
                                    itemName={item.name}
                                />
                            ) : (
                                <AddWithRatingAction
                                    itemName={item.name}
                                    onSubmit={async (rating) => {
                                        if (item.tmdb_id) {
                                            await addToListAsync({
                                                media_type: item.media_type,
                                                rating: rating,
                                                tmdb_id: item.tmdb_id,
                                            });
                                        }
                                    }}
                                />
                            )
                        }
                    />
                ))}
            </MediaList>
        </div>
    );
}
