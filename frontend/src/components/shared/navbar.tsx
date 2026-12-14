import { Link, useNavigate, useRouter } from '@tanstack/react-router';
import { Container } from '../elements/container';
import { HugeiconsIcon } from '@hugeicons/react';
import {
    DashboardBrowsingIcon,
    FlimSlateIcon,
    LoginIcon,
    LogoutIcon,
    Menu01Icon,
    UserAdd01Icon,
} from '@hugeicons/core-free-icons';
import { Button, buttonVariants } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { ThemeToggle } from './theme-toggle';
import type { User } from '#/lib/api/users';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { logout, logoutMutationOptions } from '#/lib/api/auth';
import { toast } from 'sonner';
import { useState } from 'react';

export type NavbarProps = {
    user: User | null;
};

export function Navbar({ user }: NavbarProps) {
    const isAuthenticated = !!user;

    return (
        <nav className="py-4 border-b">
            <Container className="flex items-center justify-between">
                <Link
                    to="/"
                    className="flex items-center gap-2 font-bold text-lg transition hover:text-primary duration-150"
                >
                    <HugeiconsIcon icon={FlimSlateIcon} className="size-6" />{' '}
                    <span>NxtFlick.tv</span>
                </Link>

                <div className="hidden items-center md:flex gap-2">
                    <ThemeToggle />
                    {isAuthenticated ? (
                        <UserDropdown user={user} />
                    ) : (
                        <>
                            <Link
                                to="/auth/sign-in"
                                className={buttonVariants()}
                            >
                                <HugeiconsIcon
                                    icon={LoginIcon}
                                    className="size-4"
                                />
                                <span>Sign In</span>
                            </Link>
                            <Link
                                to="/auth/sign-up"
                                className={buttonVariants({
                                    variant: 'outline',
                                })}
                            >
                                <HugeiconsIcon
                                    icon={UserAdd01Icon}
                                    className="size-4"
                                />
                                <span>Sign Up</span>
                            </Link>
                        </>
                    )}
                </div>

                <div className="md:hidden">
                    {user ? (
                        <UserDropdown user={user} />
                    ) : (
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                openOnHover
                                render={<Button variant={'ghost'} />}
                            >
                                <HugeiconsIcon
                                    icon={Menu01Icon}
                                    className="size-4"
                                />
                                <span className="sr-only">Open Menu</span>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>
                                        Account
                                    </DropdownMenuLabel>
                                    <DropdownMenuItem
                                        nativeButton={false}
                                        render={<Link to="/auth/sign-in" />}
                                    >
                                        <HugeiconsIcon
                                            icon={LoginIcon}
                                            className="size-4"
                                        />
                                        <span>Sign In</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        nativeButton={false}
                                        render={<Link to="/auth/sign-up" />}
                                    >
                                        <HugeiconsIcon
                                            icon={UserAdd01Icon}
                                            className="size-4"
                                        />
                                        <span>Sign Up</span>
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </Container>
        </nav>
    );
}

function UserDropdown({ user }: { user: User }) {
    const queryClient = useQueryClient();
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
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button className={'rounded-full p-0'} variant={'ghost'} />
                }
            >
                <Avatar className={'rounded-full'}>
                    <AvatarFallback>
                        {user.first_name[0]}
                        {user.last_name[0]}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={'w-56'}>
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Account</DropdownMenuLabel>
                    <DropdownMenuItem render={<Link to="/dashboard" />}>
                        <HugeiconsIcon icon={DashboardBrowsingIcon} />
                        Dashboard
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    onClick={() => handleLogout(queryClient)}
                    disabled={isPending}
                >
                    <HugeiconsIcon icon={LogoutIcon} />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
