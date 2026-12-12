import React from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

// The cancellation sits at the bottom of the plan list, so the upgrade and
// Family Vault options are seen before the way out. No plan carries a prorated
// refund: canceling keeps access to the end of the paid period, nothing back.
export default function CancelSubscriptionButton({ onCancel, canceling, keepLabel = 'Keep Premium', description }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="w-full h-10 rounded-xl" disabled={canceling}>
          {canceling ? 'Submitting…' : 'Cancel membership'}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel your subscription?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{keepLabel}</AlertDialogCancel>
          <AlertDialogAction onClick={onCancel} disabled={canceling}>
            {canceling ? 'Submitting…' : 'Request cancellation'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}