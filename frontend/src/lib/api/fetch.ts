import { getAccessToken, setAccessToken } from './token';

const BASE_PATH = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/';

export type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    limit: number;
    total_results: number;
    total_pages: number;
};

function request(
    path: string,
    options: RequestInit | undefined,
    token: string | null,
): Promise<Response> {
    const headers = new Headers(options?.headers);

    if (typeof options?.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return fetch(`${BASE_PATH}${path}`, {
        credentials: 'include',
        ...options,
        headers,
    });
}

let refreshing: Promise<string> | null = null;
export async function refreshAccessToken(): Promise<string> {
    refreshing ??= (async () => {
        try {
            const response = await request(
                'auth/refresh',
                {
                    method: 'POST',
                },
                null,
            );

            if (!response.ok) {
                throw await toApiError(response);
            }

            const { access_token } = (await response.json()) as {
                access_token: string;
            };

            setAccessToken(access_token);
            return access_token;
        } catch (err) {
            setAccessToken(null);
            throw err;
        } finally {
            refreshing = null;
        }
    })();

    return refreshing;
}

export async function apiFetch<T>(
    path: string,
    options?: RequestInit,
): Promise<T> {
    const token = getAccessToken();
    let response = await request(path, options, token);

    if (response.status === 401 && token) {
        const newToken = await refreshAccessToken();
        response = await request(path, options, newToken);
    }

    if (!response.ok) {
        throw await toApiError(response);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return (await response.json()) as T;
}

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status_code: number,
        public readonly fields?: Record<string, string>,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

type ValidationItem = {
    loc: (string | number)[];
    msg: string;
};

type ErrorBody = {
    detail?: string | ValidationItem[];
};

async function toApiError(response: Response): Promise<ApiError> {
    let body: ErrorBody | undefined;
    try {
        body = (await response.json()) as ErrorBody;
    } catch (err) {}

    const detail = body?.detail;
    if (typeof detail === 'string') {
        return new ApiError(detail, response.status);
    }

    if (Array.isArray(detail)) {
        const fields: Record<string, string> = {};
        for (const item of detail) {
            const name = String(item.loc[item.loc.length - 1]);
            fields[name] ??= item.msg;
        }

        return new ApiError('Validation failed', response.status, fields);
    }

    return new ApiError(
        response.statusText || 'Request failed',
        response.status,
    );
}
