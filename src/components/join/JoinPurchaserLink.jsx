import React from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';

// The other side of an invitation: whoever bought the family plan lands here
// too, and needs to know where codes come from and how to hand them out.
export default function JoinPurchaserLink() {
  return (
    <Link
      to="/family"
      className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left hover:bg-secondary/60"
    >
      <Users size={18} className="mt-0.5 shrink-0 text-accent" />
      <div className="min-w-0">
        <p className="text-sm font-medium">Sent this invite?</p>
        <p className="text-[13px] text-muted-foreground mt-0.5 leading-snug">
          Your Family dashboard makes one code per person. Share the code or its link — each one fills a seat when it's claimed.
        </p>
      </div>
    </Link>
  );
}