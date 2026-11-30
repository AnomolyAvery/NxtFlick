import { useAppForm } from '#/lib/forms';
import { AlertTriangle, UserAdd01Icon } from '@hugeicons/core-free-icons';
import { Field, FieldDescription, FieldGroup } from '../ui/field';
import { Link, useNavigate } from '@tanstack/react-router';
import { createUser, createUserSchema } from '#/lib/api/users';
import { ApiError } from '#/lib/api/fetch';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { HugeiconsIcon } from '@hugeicons/react';
import { toast } from 'sonner';

export function SignUpForm() {
    const navigate = useNavigate();

    const form = useAppForm({
        validators: {
            onSubmit: createUserSchema,
            onSubmitAsync: async ({ value }) => {
                try {
                    await createUser(value);
                } catch (err) {
                    if (err instanceof ApiError) {
                        if (err.status_code === 409) {
                            return { fields: { email: err.message } };
                        }

                        return {
                            form: err.message,
                            fields: err.fields ?? [],
                        };
                    }

                    return {
                        form: 'Could not reach the server. Please try again.',
                        fields: {},
                    };
                }

                return undefined;
            },
        },
        defaultValues: {
            first_name: '',
            last_name: '',
            email: '',
            password: '',
            confirm_password: '',
        },
        onSubmit: async () => {
            toast.success('Account created!', {
                description: 'Sign in with your new account to continue...',
            });
            await navigate({ to: '/auth/sign-in' });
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
                    <h1 className="text-2xl font-bold">Create a new account</h1>
                    <p className="text-sm text-balance text-muted-foreground">
                        Enter the details below to register for your account
                    </p>
                </div>
                <form.Subscribe selector={(state) => state.errorMap.onSubmit}>
                    {(error) =>
                        typeof error === 'string' ? (
                            <Alert>
                                <HugeiconsIcon
                                    icon={AlertTriangle}
                                    className="size-4"
                                />
                                <AlertTitle>Oops! An error occurred</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        ) : null
                    }
                </form.Subscribe>
                <div className="grid sm:grid-cols-2 gap-7">
                    <form.AppField name="first_name">
                        {(field) => (
                            <field.TextField
                                label="First name"
                                placeholder="John"
                            />
                        )}
                    </form.AppField>
                    <form.AppField name="last_name">
                        {(field) => (
                            <field.TextField
                                label="Last name"
                                placeholder="Doe"
                            />
                        )}
                    </form.AppField>
                </div>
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
                <form.AppField name="confirm_password">
                    {(field) => (
                        <field.TextField
                            label="Confirm Password"
                            type="password"
                            placeholder="Confirm Password"
                        />
                    )}
                </form.AppField>
                <Field>
                    <form.AppForm>
                        <form.SubmitButton
                            label="Sign Up"
                            icon={UserAdd01Icon}
                        />
                    </form.AppForm>
                    <FieldDescription className="text-center">
                        Already have an account?{' '}
                        <Link
                            to="/auth/sign-in"
                            className="underline underline-offset-4"
                        >
                            Sign in
                        </Link>
                    </FieldDescription>
                </Field>
            </FieldGroup>
        </form>
    );
}
