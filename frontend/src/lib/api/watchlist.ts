import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { apiFetch, type PaginatedResponse } from './fetch';
import type { Media } from './media';
import z from 'zod';
import type { Item } from '#/components/shared/cinema-backdrop';
import { generateTMDBImageURL } from '../utils';

export type WatchlistItem = {
    id: number;
    rating: number;
    media: Media;
};

async function fetchWatchlist(page: number) {
    const params = new URLSearchParams({
        page: page.toString(),
    });

    const response = await apiFetch<PaginatedResponse<WatchlistItem>>(
        'watchlist?' + params.toString(),
    );

    if (response.total_results > 0) {
        const items = response.data.map(
            (item) =>
                ({
                    title: item.media.name,
                    poster: item.media.poster_path
                        ? generateTMDBImageURL(item.media.poster_path)
                        : undefined,
                }) satisfies Item,
        );

        localStorage.setItem('watchlist_posters', JSON.stringify(items));
    }

    return response;
}

export const buildWatchlistQuery = (page: number) => {
    return queryOptions({
        queryKey: ['watchlist', page],
        queryFn: () => fetchWatchlist(page),
    });
};

export const addToWatchlistSchema = z.object({
    tmdb_id: z.number(),
    media_type: z.enum(['tv', 'movie']),
    rating: z.number().min(0).max(10),
});

function addToWatchlist(input: z.infer<typeof addToWatchlistSchema>) {
    return apiFetch<WatchlistItem>('watchlist', {
        method: 'POST',
        body: JSON.stringify(input),
    });
}

export const addToWatchlistMutationOptions = mutationOptions({
    mutationFn: addToWatchlist,
});

function updateWatchlistRating(mediaId: number, rating: number) {
    return apiFetch<WatchlistItem>(`watchlist/${mediaId}`, {
        method: 'PUT',
        body: JSON.stringify({ rating }),
    });
}

export const updateWatchlistRatingMutationOptions = mutationOptions({
    mutationFn: ({ mediaId, rating }: { mediaId: number; rating: number }) => {
        return updateWatchlistRating(mediaId, rating);
    },
});

function removeFromWatchlist(mediaId: number) {
    return apiFetch(`watchlist/${mediaId}`, {
        method: 'DELETE',
    });
}

export const removeFromWatchlistMutationOptions = mutationOptions({
    mutationFn: removeFromWatchlist,
});
