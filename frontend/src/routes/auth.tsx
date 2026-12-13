import { CinemaBackdrop } from '#/components/shared/cinema-backdrop';
import { FlimSlateIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
    createFileRoute,
    Link,
    Outlet,
    redirect,
    useRouterState,
} from '@tanstack/react-router';
import { motion } from 'motion/react';

export const Route = createFileRoute('/auth')({
    beforeLoad: ({ context }) => {
        if (context.user) throw redirect({ to: '/' });
    },
    component: AuthLayout,
});

function AuthLayout() {
    const pathname = useRouterState({ select: (s) => s.location.pathname });

    return (
        <div className="grid min-h-svh lg:grid-cols-2">
            <div className="flex flex-col gap-4 p-6 md:p-10">
                <div className="flex justify-center gap-2 md:justify-start">
                    <Link
                        to="/"
                        className="flex items-center gap-2 font-medium"
                    >
                        <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                            <HugeiconsIcon
                                icon={FlimSlateIcon}
                                className="size-4"
                            />
                        </div>
                        NxtFlick.tv
                    </Link>
                </div>
                <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-xs">
                        <motion.div
                            key={pathname}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                        >
                            <Outlet />
                        </motion.div>
                    </div>
                </div>
            </div>
            <div className="relative hidden lg:block">
                <CinemaBackdrop />
            </div>
        </div>
    );
}
