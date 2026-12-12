import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Loader2 } from 'lucide-react';

// The last look before anything is written. The old and new values sit side by
// side so a typo is caught here, not discovered days later on a card.
export default function ConfirmChangeDialog({ open, onOpenChange, label, from, to, onConfirm, saving }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Save this change?</AlertDialogTitle>
          <AlertDialogDescription>
            Check it once more. Nothing changes until you confirm.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="rounded-xl border border-border bg-secondary/40 p-3 space-y-2 text-sm">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div>
            <p className="text-xs text-muted-foreground">Now</p>
            <p className="break-words">{from || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">After saving</p>
            <p className="font-medium break-words">{to}</p>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>Go back</AlertDialogCancel>
          <AlertDialogAction
            disabled={saving}
            onClick={(event) => {
              // Keep the dialog open until the save finishes, so a failure
              // leaves the review on screen instead of silently closing.
              event.preventDefault();
              onConfirm();
            }}
          >
            {saving ? <Loader2 size={15} className="" aria-hidden="true" /> : null}
            Confirm and save
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}