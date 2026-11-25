import { Link } from '@tanstack/react-router';
import { Container } from '../elements/container';
import { HugeiconsIcon } from '@hugeicons/react';
import { FlimSlateIcon, Menu01Icon } from '@hugeicons/core-free-icons';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { ThemeToggle } from './theme-toggle';

export function Navbar() {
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
                    <Button>Sign In</Button>
                    <Button variant={'outline'}>Sign Up</Button>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        className={'md:hidden'}
                        openOnHover
                        render={<Button variant={'ghost'} />}
                    >
                        <HugeiconsIcon icon={Menu01Icon} className="size-4" />
                        <span className="sr-only">Open Menu</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Account</DropdownMenuLabel>
                            <DropdownMenuItem>Sign In</DropdownMenuItem>
                            <DropdownMenuItem>Sign Up</DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </Container>
        </nav>
    );
}
