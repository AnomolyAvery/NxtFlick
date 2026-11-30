import { SignUpForm } from '#/components/auth/sign-up-form';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/auth/sign-up')({
    component: RouteComponent,
});

function RouteComponent() {
    return <SignUpForm />;
}
