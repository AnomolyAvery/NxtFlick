import { Outlet, createRootRoute } from '@tanstack/react-router';

import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';

import '../styles.css';
import { Container } from '#/components/elements/container';
import { Navbar } from '#/components/shared/navbar';
import { ThemeProvider } from '#/components/shared/theme-provider';

export const Route = createRootRoute({
    component: RootComponent,
});

function RootComponent() {
    return (
        <ThemeProvider defaultTheme="dark" storageKey="nxtflick-ui-theme">
            <header>
                <Navbar />
            </header>
            <Container>
                <Outlet />
            </Container>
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
