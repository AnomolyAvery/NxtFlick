import z from 'zod';
import { queryOptions } from '@tanstack/react-query';
import { ApiError, apiFetch, refreshAccessToken } from './fetch';
import { getAccessToken } from './token';

export type User = {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
};

export const createUserSchema = z
    .object({
        email: z.email().max(255),
        password: z.string().min(8).max(128),
        confirm_password: z.string().min(8).max(128),
        first_name: z.string().min(1).max(100),
        last_name: z.string().min(1).max(100),
    })
    .refine((data) => data.password === data.confirm_password, {
        message: "Passwords don't match",
        path: ['confirm_password'],
    });

export async function createUser(
    data: z.infer<typeof createUserSchema>,
): Promise<User> {
    const { confirm_password: _, ...rest } = data;
    const response = await apiFetch<User>('users', {
        method: 'POST',
        body: JSON.stringify(rest),
    });

    return response;
}

export const currentUserQueryOptions = queryOptions({
    queryKey: ['users', 'me'],
    queryFn: async (): Promise<User | null> => {
        try {
            if (!getAccessToken()) await refreshAccessToken();
            return await apiFetch<User>('users/me');
        } catch (err) {
            if (err instanceof ApiError && err.status_code === 401) {
                return null;
            }

            throw err;
        }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
});
