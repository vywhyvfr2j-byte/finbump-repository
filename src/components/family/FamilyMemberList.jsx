import React from 'react';
import { Button } from '@/components/ui/button';
import FamilyMemberRow from '@/components/family/FamilyMemberRow';

// Everyone whose seat is live on the plan: the owner first, then each member.
// Invitations still waiting to be claimed live in the invite-codes section.
export default function FamilyMemberList({ model, onRemove, busy }) {
  const memberMeta = (m) => {
    if (!m.active) return `seat ended ${m.coversUntil || ''}`.trim();
    const parts = [];
    if (m.joined) parts.push(`joined ${m.joined}`);
    if (m.coversUntil) parts.push(`covered to ${m.coversUntil}`);
    return parts.join(' · ');
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Members on your plan</p>

      <FamilyMemberRow
        name={`${model.owner.name} (you)`}
        email={model.owner.email}
        statusLabel="Owner"
        tone="owner"
        rate={model.owner.covered ? 'Free' : model.owner.rate}
        meta={model.seatPack ? 'your own seat is covered by your plan' : 'your own seat'}
      />

      {model.members.map((member) => (
        <FamilyMemberRow
          key={member.id}
          name={member.name}
          email={member.email}
          statusLabel={member.active ? 'Active' : 'Seat ended'}
          tone={member.active ? 'active' : 'ended'}
          rate={member.rate}
          meta={memberMeta(member)}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemove(member)}
            disabled={busy}
            className="text-destructive hover:text-destructive"
          >
            Remove
          </Button>
        </FamilyMemberRow>
      ))}

      {model.members.length === 0 && (
        <p className="text-[11px] text-muted-foreground leading-snug">
          No one has joined yet. Generate a code above and send it to the first person you want on
          your plan.
        </p>
      )}
    </div>
  );
}