import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs';
import { MyRecommendations } from '#/components/watchlist/my-recommendations';
import { MyWatchlist } from '#/components/watchlist/my-watchlist';
import { buildWatchlistQuery } from '#/lib/api/watchlist';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/_authenticated/dashboard/')({
    component: RouteComponent,
});

function RouteComponent() {
    const { user } = Route.useRouteContext();

    const [page, setPage] = useState(1);
    const { data: response, refetch } = useQuery(buildWatchlistQuery(page));

    const items = response?.data;

    const average = items?.length
        ? items.reduce((sum, item) => sum + item.rating, 0) / items.length
        : null;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Welcome back, {user.first_name}!
                </h1>
                <p className="mt-2 text-muted-foreground">
                    {items?.length} {items?.length === 1 ? 'title' : 'titles'}{' '}
                    on your list
                    {average !== null &&
                        ` · ${average.toFixed(1)} average rating`}
                </p>
            </div>
            <Tabs defaultValue={'my_list'}>
                <TabsList>
                    <TabsTrigger value={'my_list'}>My Watchlist</TabsTrigger>
                    <TabsTrigger value={'recommended'}>Recommended</TabsTrigger>
                </TabsList>
                <TabsContent value={'my_list'}>
                    {items && <MyWatchlist page={page} />}
                    {(!items || items.length === 0) && <p>No items found...</p>}
                </TabsContent>
                <TabsContent value={'recommended'}>
                    {items && (
                        <MyRecommendations
                            watchlist={items ?? []}
                            onWatchlistChange={refetch}
                        />
                    )}
                    {!items && <p>Add items to 'My Watchlist' first!</p>}
                </TabsContent>
            </Tabs>
        </div>
    );
}
