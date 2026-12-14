import { Outlet, createRootRouteWithContext } from '@tanstack/react-router';

import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';

import '../styles.css';
import { ThemeProvider } from '#/components/shared/theme-provider';
import { Toaster } from '#/components/ui/sonner';
import type { QueryClient } from '@tanstack/react-query';
import { currentUserQueryOptions } from '#/lib/api/users';
import { TooltipProvider } from '#/components/ui/tooltip';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
    {
        beforeLoad: async ({ context }) => ({
            user: await context.queryClient.query(currentUserQueryOptions),
        }),
        component: RootComponent,
    },
);

function RootComponent() {
    return (
        <ThemeProvider defaultTheme="dark" storageKey="nxtflick-ui-theme">
            <TooltipProvider>
                <Outlet />
            </TooltipProvider>
            <Toaster />
            <TanStackDevtools
                config={{
                    position: 'bottom-right',
                }}
                plugins={[
                    {
                        name: 'TanStack Router',
                        render: <TanStackRouterDevtoolsPanel />,
                    },
                ]}
            />
        </ThemeProvider>
    );
}
