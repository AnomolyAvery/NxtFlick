import { Container } from '#/components/elements/container';
import { Navbar } from '#/components/shared/navbar';
import { Button } from '#/components/ui/button';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
    const { user } = Route.useRouteContext();
    return (
        <>
            <header>
                <Navbar user={user} />
            </header>
            <Container>
                <div className="py-8">
                    <h1 className="text-4xl font-bold">Welcome to NxtFlick!</h1>
                    <p className="mt-4 text-lg">
                        Find your next watch with the few clicks of a button!
                    </p>
                    <Button>Get Started</Button>
                </div>
            </Container>
        </>
    );
}
