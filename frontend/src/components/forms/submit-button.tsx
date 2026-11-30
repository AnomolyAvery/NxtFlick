import { useFormContext } from '@/lib/forms';
import { Button } from '../ui/button';
import { Spinner } from '../ui/spinner';
import type { ComponentProps } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';

type SubmitButtonProps = ComponentProps<typeof Button> & {
    label: string;
    icon?: ComponentProps<typeof HugeiconsIcon>['icon'];
};

export function SubmitButton({ label, ...props }: SubmitButtonProps) {
    const form = useFormContext();
    const { icon: _, ...rest } = props;

    return (
        <form.Subscribe selector={(s) => s.isSubmitting}>
            {(isSubmitting) => (
                <Button type="submit" {...rest}>
                    {isSubmitting && <Spinner />}
                    {!isSubmitting && props.icon && (
                        <HugeiconsIcon icon={props.icon} />
                    )}
                    {label}
                </Button>
            )}
        </form.Subscribe>
    );
}
