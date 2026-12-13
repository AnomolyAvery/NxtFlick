import { cn, generateTMDBImageURL } from '#/lib/utils';
import type { ComponentPropsWithoutRef } from 'react';

type MediaPosterProps = ComponentPropsWithoutRef<'div'> & {
    imageURI: string | null;
    imageAlt: string;
};

export function MediaPoster({
    imageURI,
    imageAlt,
    className,
    ...props
}: MediaPosterProps) {
    return (
        <div
            className={cn(
                'aspect-2/3 flex-none overflow-hidden rounded-md bg-primary',
                className,
            )}
            {...props}
        >
            {imageURI ? (
                <img
                    src={generateTMDBImageURL(imageURI, 'w500')}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                />
            ) : (
                <div className="flex size-full items-end p-3 text-sm text-zinc-400">
                    {imageAlt}
                </div>
            )}
        </div>
    );
}
