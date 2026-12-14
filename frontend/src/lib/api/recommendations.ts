import { queryOptions } from '@tanstack/react-query';
import { apiFetch } from './fetch';
import type { MediaSearchResult } from './media';

function fetchRecommendations() {
    return apiFetch<MediaSearchResult>('recommendations/weekly');
}

export const recommendationsQueryOptions = queryOptions({
    queryKey: ['recommendations'],
    queryFn: fetchRecommendations,
});
