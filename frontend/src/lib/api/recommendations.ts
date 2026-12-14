import { queryOptions } from '@tanstack/react-query';
import { apiFetch } from './fetch';
import type { MediaSearchItem } from './media';

export const sourceLabels: Record<RecommendationOutput['source'], string> = {
    personalized: 'Personalized',
    trending: 'Trending',
};

export type RecommendationOutput = {
    source: 'personalized' | 'trending';
    week: string;
    results: MediaSearchItem[];
};

function fetchRecommendations() {
    return apiFetch<RecommendationOutput>('recommendations/weekly');
}

export const recommendationsQueryOptions = queryOptions({
    queryKey: ['recommendations'],
    queryFn: fetchRecommendations,
});
