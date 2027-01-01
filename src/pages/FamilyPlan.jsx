import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import TopNav from '@/components/TopNav';
import PageSkeleton from '@/components/PageSkeleton';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-dialog';
import FamilySummary from '@/components/family/FamilySummary';
import FamilyNextSteps from '@/components/family/FamilyNextSteps';
import FamilyInviteCodes from '@/components/family/FamilyInviteCodes';
import FamilyMemberList from '@/components/family/FamilyMemberList';
import NoFamilyPlan from '@/components/family/NoFamilyPlan';
import { buildFamilyModel } from '@/lib/familyDashboard';
import { ArrowRight } from 'lucide-react';

// The Family Plan dashboard: one screen that answers who is on the plan, what
// each seat costs, and how to add the next person.
export default function FamilyPlan() {
  const [model, setModel] = useState(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const { confirm, confirmDialog } = useConfirm();

  const load = async () => {
    const me = await base44.auth.me();
    const [credits, codes] = await Promise.all([
      base44.entities.PassCredit.filter({ ownerId: me.id }).catch(() => []),
      base44.entities.PassCode.filter({ purchaserId: me.id }).catch(() => []),
    ]);
    setModel(buildFamilyModel({ me, credits: credits || [], codes: codes || [] }));
  };

  useEffect(() => {
    load();
  }, []);

  const removeMember = async (member) => {
    const ok = await confirm({
      title: `Remove ${member.name}?`,
      description:
        'They lose access to your Family Plan right away, and the seat is free to offer to someone else.',
      confirmLabel: 'Remove',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke('revoke-pass', { passCodeId: member.id });
      const data = res?.data || res;
      if (data?.error) {
        toast({ title: 'Could not remove member', description: data.error, variant: 'destructive' });
        return;
      }
      window.base44NativeBridge?.haptics?.impact('medium');
      toast({ title: 'Member removed', description: 'That seat is free to share again.' });
      await load();
    } catch (e) {
      toast({
        title: 'Could not remove member',
        description: e?.response?.data?.error || e?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  if (!model) return <PageSkeleton />;

  return (
    <div className="min-h-[100dvh] bg-background max-w-[440px] mx-auto pb-[calc(5.5rem_+_env(safe-area-inset-bottom))]">
      <TopNav title="Family Plan" subtitle="Everyone on your plan" />

      <div className="px-5 mt-3 space-y-4">
        {!model.hasPlan ? (
          <NoFamilyPlan />
        ) : (
          <>
            <FamilySummary model={model} />
            <FamilyNextSteps available={model.available} tierLabel={model.tierLabel} />
            <FamilyInviteCodes
              available={model.available}
              totalSeats={model.totalSeats}
              invites={model.invites}
              ownerName={model.owner.name}
              tierLabel={model.tierLabel}
              onCreated={load}
            />
            <FamilyMemberList model={model} onRemove={removeMember} busy={busy} />
            <Link
              to="/settings?tab=plan"
              className="flex items-center justify-between rounded-2xl bg-card border border-border px-4 py-3 text-sm font-medium"
            >
              Billing and plan settings <ArrowRight size={16} />
            </Link>
          </>
        )}
      </div>

      {confirmDialog}
    </div>
  );
}