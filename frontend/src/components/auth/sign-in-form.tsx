import { Link, useNavigate } from '@tanstack/react-router';
import { Field, FieldDescription, FieldGroup } from '../ui/field';
import { useAppForm } from '#/lib/forms';
import { AlertTriangle, LoginIcon } from '@hugeicons/core-free-icons';
import { login, loginSchema } from '#/lib/api/auth';
import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { HugeiconsIcon } from '@hugeicons/react';
import { ApiError } from '#/lib/api/fetch';
import { setAccessToken } from '#/lib/api/token';
import { useQueryClient } from '@tanstack/react-query';
import { currentUserQueryOptions } from '#/lib/api/users';
import { toast } from 'sonner';

export function SignInForm() {
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const form = useAppForm({
        validators: {
            onSubmit: loginSchema,
        },
        defaultValues: {
            email: '',
            password: '',
        },
        onSubmit: async ({ value, formApi }) => {
            setError(null);

            try {
                const { access_token } = await login(value);

                toast.success('Welcome back!', {
                    description: 'You have been signed in successfully...',
                });
                setAccessToken(access_token);
                queryClient.removeQueries({
                    queryKey: currentUserQueryOptions.queryKey,
                });
                await navigate({ to: '/' });
            } catch (err) {
                formApi.resetField('password');
                setError(
                    err instanceof ApiError
                        ? err.message
                        : 'Could not reach the server. Please try again.',
                );
            }
        },
    });

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();

                void form.handleSubmit();
            }}
            className={'flex flex-col gap-6'}
        >
            <FieldGroup>
                <div className="flex flex-col items-center gap-1 text-center">
                    <h1 className="text-2xl font-bold">
                        Login to your account
                    </h1>
                    <p className="text-sm text-balance text-muted-foreground">
                        Enter your email below to login to your account
                    </p>
                </div>

                {error && (
                    <Alert>
                        <HugeiconsIcon
                            icon={AlertTriangle}
                            className="size-4"
                        />
                        <AlertTitle>Oops! An error occurred</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                <form.AppField name="email">
                    {(field) => (
                        <field.TextField
                            label="Email"
                            type="email"
                            placeholder="m@example.com"
                        />
                    )}
                </form.AppField>
                <form.AppField name="password">
                    {(field) => (
                        <field.TextField
                            label="Password"
                            type="password"
                            placeholder="Password"
                        />
                    )}
                </form.AppField>
                <Field>
                    <form.AppForm>
                        <form.SubmitButton label="Sign In" icon={LoginIcon} />
                    </form.AppForm>
                    <FieldDescription className="text-center">
                        Don&apos;t have an account?{' '}
                        <Link
                            to="/auth/sign-up"
                            className="underline underline-offset-4"
                        >
                            Sign up
                        </Link>
                    </FieldDescription>
                </Field>
            </FieldGroup>
        </form>
    );
}
