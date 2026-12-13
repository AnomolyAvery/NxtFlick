import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { apiFetch, type PaginatedResponse } from './fetch';
import type { Media } from './media';
import z from 'zod';

export type WatchlistItem = {
    id: number;
    rating: number;
    media: Media;
};

function fetchWatchlist(page: number) {
    const params = new URLSearchParams({
        page: page.toString(),
    });

    return apiFetch<PaginatedResponse<WatchlistItem>>(
        'watchlist?' + params.toString(),
    );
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
