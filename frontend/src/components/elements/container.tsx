import { cn } from 'cn';
import type { ComponentPropsWithoutRef } from 'react';

type ContainerProps = ComponentPropsWithoutRef<'div'>;

export function Container({ className, children }: ContainerProps) {
    return (
        <div
            className={cn(
                'max-w-6xl container mx-auto px-2 md:px-4 lg:px-6',
                className,
            )}
        >
            {children}
        </div>
    );
}
