import z from 'zod';
import { apiFetch } from './fetch';
import { setAccessToken } from './token';
import { mutationOptions, type QueryClient } from '@tanstack/react-query';
import { currentUserQueryOptions } from './users';

export const loginSchema = z.object({
    email: z.email().max(255),
    password: z.string().min(8).max(128),
});

export type TokenResponse = {
    access_token: string;
};

export async function login(
    data: z.infer<typeof loginSchema>,
): Promise<TokenResponse> {
    const response = await apiFetch<TokenResponse>('auth/login', {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        method: 'POST',
        body: new URLSearchParams({
            username: data.email,
            password: data.password,
        } as Record<string, string>),
    });

    return response;
}

export const logoutMutationOptions = mutationOptions({
    mutationFn: logout,
});

export async function logout(queryClient: QueryClient) {
    await apiFetch<void>('auth/logout', {
        method: 'POST',
    }).catch(() => {});
    setAccessToken(null);
    queryClient.setQueryData(currentUserQueryOptions.queryKey, null);
}
