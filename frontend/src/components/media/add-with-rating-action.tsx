import { useState } from 'react';
import { Button } from '../ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../ui/dialog';
import { MediaItemAction } from './media-list';

export function RatingPicker({
    value,
    onChange,
}: {
    value: number | null;
    onChange: (rating: number) => void;
}) {
    return (
        <div
            role="group"
            aria-label="Your rating out of 10"
            className="grid grid-cols-6 gap-2"
        >
            {Array.from({ length: 11 }, (_, n) => (
                <Button
                    key={n}
                    type="button"
                    variant={value === n ? 'default' : 'outline'}
                    aria-pressed={value === n}
                    onClick={() => onChange(n)}
                >
                    {n}
                </Button>
            ))}
        </div>
    );
}

type AddWithRatingActionProps = {
    itemName: string;
    /** Return the mutation promise; the dialog closes on success, stays open on failure */
    onSubmit: (rating: number) => Promise<unknown>;
};

export function AddWithRatingAction({
    itemName,
    onSubmit,
}: AddWithRatingActionProps) {
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit() {
        if (rating === null) return;
        setSubmitting(true);
        try {
            await onSubmit(rating);
            setOpen(false);
        } catch {
            // keep the dialog open so the user can retry; surface a toast here if you have one
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) setRating(null);
            }}
        >
            <DialogTrigger
                render={<MediaItemAction intent="add" itemName={itemName} />}
            />

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Rate {itemName}</DialogTitle>
                    <DialogDescription>
                        Pick a rating from 0 to 10 to add it to your list.
                    </DialogDescription>
                </DialogHeader>

                <RatingPicker value={rating} onChange={setRating} />

                <DialogFooter>
                    <Button
                        type="button"
                        disabled={rating === null || submitting}
                        onClick={handleSubmit}
                    >
                        {submitting ? 'Adding…' : 'Add to list'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
