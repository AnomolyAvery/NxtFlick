import { mutationOptions } from '@tanstack/react-query';
import z from 'zod';
import { apiFetch } from './fetch';

export const searchMediaSchema = z.object({
    query: z.string().min(3).max(255),
});
type SearchMediaInput = z.infer<typeof searchMediaSchema>;

export type MediaSearchItem = {
    id?: number;
    tmdb_id?: number;
    media_type: 'tv' | 'movie';
    name: string;
    overview: string;
    release_date: string;
    poster_path: string;
    backdrop_path: string;
    vote_average: number;
    watchlist_media_id: number | null;
};

export type MediaSearchResult = {
    results: MediaSearchItem[];
    page: number;
    total_pages: number;
    total_results: number;
};

export const searchMediaMutationOptions = mutationOptions({
    mutationFn: async ({ query }: SearchMediaInput) => {
        return apiFetch<MediaSearchResult>('media/search', {
            method: 'POST',
            body: JSON.stringify({
                query,
            }),
        });
    },
});

export type Media = {
    id: number;
    name: string;
    type: 'tv' | 'movie';
    tmdb_id: number;
    overview: string;
    release_date: string | null;
    poster_path: string | null;
    backdrop_path: string | null;
    metadata_expires_at: string | null;
    metadata_fetched_at: string | null;
    created_at: string;
    updated_at: string;
};

export const typeLabel: Record<Media['type'], string> = {
    movie: 'Movie',
    tv: 'TV Show',
};
