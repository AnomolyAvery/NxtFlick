import { cn } from '#/lib/utils';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { MediaPoster } from './media-poster';
import { typeLabel } from '#/lib/api/media';
import { Button } from '../ui/button';
import { Link } from '@tanstack/react-router';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from '../ui/hover-card';

type MediaListProps = ComponentPropsWithoutRef<'ul'>;

export function MediaList({ children, className, ...props }: MediaListProps) {
    return (
        <ul
            {...props}
            className={cn(
                'grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4',
                className,
            )}
        >
            {children}
        </ul>
    );
}

export type MediaItem = {
    name: string;
    overview: string;
    poster_path: string | null;
    release_date: string | null;
    type: 'movie' | 'tv';
};

type MediaListItemProps = {
    item: MediaItem;
    rating?: number;
    action?: ReactNode;
    footer?: ReactNode;
};

export function MediaListItem({
    item,
    rating,
    action,
    footer,
}: MediaListItemProps) {
    return (
        <li className="group">
            <div className="relative overflow-hidden rounded-xl">
                <MediaPoster
                    className="w-full"
                    imageAlt={item.name}
                    imageURI={item.poster_path}
                />

                {action && (
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-black/60 opacity-0 transition-opacity duration-150 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                    />
                )}

                {rating !== undefined && (
                    <span
                        aria-label={`Rated ${rating} out of 10`}
                        className="absolute right-2 top-2 flex h-7 min-w-8 items-center justify-center rounded-full border bg-background px-2 text-xs font-semibold"
                    >
                        {rating}
                    </span>
                )}

                {action && (
                    <div className="pointer-events-none absolute inset-0 flex items-start justify-start p-2 [@media(hover:hover)]:items-center [@media(hover:hover)]:justify-center">
                        {action}
                    </div>
                )}
            </div>

            <MediaTitle name={item.name} overview={item.overview} />
            <p className="mt-2 text-sm text-muted-foreground">
                {typeLabel[item.type]}
                {item.release_date
                    ? ` · ${new Date(item.release_date).getFullYear()}`
                    : ''}
            </p>
            {footer}
        </li>
    );
}

export function MediaTitle({
    name,
    overview,
}: {
    name: string;
    overview?: string | null;
}) {
    const title = (
        <p
            tabIndex={overview ? 0 : undefined}
            className="mt-2 line-clamp-1 text-sm font-semibold"
        >
            {name}
        </p>
    );

    if (!overview) return title;

    return (
        <HoverCard>
            <HoverCardTrigger>{title}</HoverCardTrigger>
            <HoverCardContent className="w-80">
                <p className="text-sm font-semibold">{name}</p>
                <p className="mt-1 line-clamp-6 text-sm text-muted-foreground">
                    {overview}
                </p>
            </HoverCardContent>
        </HoverCard>
    );
}

/* ---------- Action button (the only part that knows about intents) ---------- */

const intents = {
    add: {
        variant: 'default',
        label: (name: string) => `Add ${name} to your list`,
        icon: <path d="M12 5v14M5 12h14" />,
    },
    remove: {
        variant: 'destructive',
        label: (name: string) => `Remove ${name} from your list`,
        icon: <path d="M6 6l12 12M18 6L6 18" />,
    },
    added: {
        variant: 'secondary',
        label: (name: string) => `${name} is already in your list`,
        icon: <path d="M5 12l5 5L20 7" />,
    },
    edit: {
        variant: 'secondary',
        label: (name: string) => `Edit or remove ${name}`,
        icon: (
            <>
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </>
        ),
    },
} as const;

type MediaItemActionProps = Omit<
    ComponentPropsWithoutRef<typeof Button>,
    'variant' | 'size' | 'children' | 'aria-label'
> & {
    intent: keyof typeof intents;
    itemName: string;
    pending?: boolean;
};

export function MediaItemAction({
    intent,
    itemName,
    pending = false,
    onClick,
    disabled,
    className,
    ...props
}: MediaItemActionProps) {
    const config = intents[intent];

    return (
        <Button
            {...props}
            type="button"
            variant={config.variant}
            size="icon"
            aria-label={config.label(itemName)}
            disabled={disabled || pending || intent === 'added'}
            onClick={onClick}
            className={cn(
                'pointer-events-auto size-8 rounded-full transition duration-150 [@media(hover:hover)]:size-12 [@media(hover:hover)]:scale-75 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:scale-100 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100',
                className,
            )}
        >
            <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                {config.icon}
            </svg>
        </Button>
    );
}

export function AddMediaTile() {
    return (
        <Link
            to="/dashboard/search"
            className={
                'flex aspect-2/3 w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed font-semibold transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
            }
        >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    aria-hidden="true"
                >
                    <path d="M12 5v14M5 12h14" />
                </svg>
            </span>
            Add media
        </Link>
    );
}
