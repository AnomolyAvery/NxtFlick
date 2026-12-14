import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../ui/dialog';
import { MediaItemAction, MediaTitle } from './media-list';
import { RatingPicker } from './add-with-rating-action';
import { Button } from '../ui/button';

type EditWatchlistActionProps = {
    itemName: string;
    itemOverview: string;
    currentRating: number;
    onSave: (rating: number) => Promise<unknown>;
    onRemove: () => Promise<unknown>;
};

export function EditWatchlistAction({
    itemName,
    itemOverview,
    currentRating,
    onSave,
    onRemove,
}: EditWatchlistActionProps) {
    const [open, setOpen] = useState(false);
    const [rating, setRating] = useState(currentRating);
    const [confirmingRemove, setConfirmingRemove] = useState(false);
    const [busy, setBusy] = useState(false);

    async function run(action: () => Promise<unknown>) {
        setBusy(true);
        try {
            await action();
            setOpen(false);
        } catch {
        } finally {
            setBusy(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                setRating(currentRating);
                setConfirmingRemove(false);
            }}
        >
            <DialogTrigger
                render={<MediaItemAction intent="edit" itemName={itemName} />}
            />

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        <MediaTitle name={itemName} overview={itemOverview} />
                    </DialogTitle>
                    <DialogDescription>
                        Change your rating, or remove it from your list.
                    </DialogDescription>
                </DialogHeader>

                <RatingPicker value={rating} onChange={setRating} />

                <DialogFooter className="gap-2 sm:justify-between">
                    {confirmingRemove ? (
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="destructive"
                                disabled={busy}
                                onClick={() => run(onRemove)}
                            >
                                {busy ? 'Removing…' : 'Yes, remove'}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={busy}
                                onClick={() => setConfirmingRemove(false)}
                            >
                                Cancel
                            </Button>
                        </div>
                    ) : (
                        <Button
                            type="button"
                            variant="ghost"
                            className="text-destructive"
                            disabled={busy}
                            onClick={() => setConfirmingRemove(true)}
                        >
                            Remove from list
                        </Button>
                    )}

                    <Button
                        type="button"
                        disabled={
                            busy || confirmingRemove || rating === currentRating
                        }
                        onClick={() => run(() => onSave(rating))}
                    >
                        {busy && !confirmingRemove ? 'Saving…' : 'Save'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
