import { Container } from '#/components/elements/container';
import { ThemeToggle } from '#/components/shared/theme-toggle';
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar';
import { Button } from '#/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu';
import { logoutMutationOptions } from '#/lib/api/auth';
import { FlimSlateIcon, CogIcon, LogoutIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useMutation } from '@tanstack/react-query';
import {
    createFileRoute,
    Link,
    Outlet,
    redirect,
    useNavigate,
    useRouter,
} from '@tanstack/react-router';
import { toast } from 'sonner';

export const Route = createFileRoute('/_authenticated')({
    beforeLoad: async ({ context }) => {
        if (!context.user) {
            throw redirect({ to: '/auth/sign-in' });
        }

        return { user: context.user };
    },
    component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
    const { user, queryClient } = Route.useRouteContext();

    const router = useRouter();
    const navigate = useNavigate();

    const { isPending, mutate: handleLogout } = useMutation({
        ...logoutMutationOptions,
        onSuccess: async () => {
            toast.success('Succesfully signed out!', {
                description:
                    'You have been signed out of your account. Sign back in to continue...',
            });
            await router.invalidate();
            await navigate({ to: '/auth/sign-in' });
        },
        onError: (err) => {
            toast.error('Oops! Failed to sign out...', {
                description: err.message,
            });
        },
    });

    return (
        <Container className="py-8 max-w-4xl space-y-8">
            <nav className="flex items-center justify-between">
                <Link
                    className="flex items-center gap-2 font-bold text-lg"
                    to="/dashboard"
                >
                    <HugeiconsIcon icon={FlimSlateIcon} />
                    NxtFlick.tv
                </Link>

                <div className="flex items-center gap-x-2">
                    <ThemeToggle />
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            className={'rounded-full p-0'}
                            render={<Button variant={'ghost'} />}
                        >
                            <Avatar>
                                <AvatarFallback>
                                    {user.first_name[0]} {user.last_name[0]}
                                </AvatarFallback>
                                <AvatarImage
                                    src={`https://unavatar.io/email/${user.email}`}
                                />
                            </Avatar>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className={'w-56'}>
                            <DropdownMenuGroup>
                                <DropdownMenuLabel>Account</DropdownMenuLabel>
                                <DropdownMenuItem>
                                    <HugeiconsIcon icon={CogIcon} />
                                    Settings
                                </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                disabled={isPending}
                                onClick={() => handleLogout(queryClient)}
                            >
                                <HugeiconsIcon icon={LogoutIcon} />
                                Sign out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </nav>

            <Outlet />
        </Container>
    );
}
