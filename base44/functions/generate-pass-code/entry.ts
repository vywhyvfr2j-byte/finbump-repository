import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { createPassFromCredit } from '../../shared/passCodes.ts';

// Called by a purchaser who bought a family package. Generates a shareable pass
// code and claims one of their remaining pass credits. The purchaser shares the
// code with a friend or family member, who redeems it via `redeem-pass-code`.
//
// passType: "annual" (1-year Premium) or "monthly" (1-month Premium).
// label: optional note about who the pass is for.
//
// The claim itself lives in shared/passCodes.ts, because the scheduled invite
// nudge creates codes the same way and the two must never diverge.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Sign in to continue.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const passType = body?.passType;
    const label = (body?.label || '').trim();

    if (passType !== 'annual' && passType !== 'monthly') {
      return Response.json({ error: 'Pick a pass type.' }, { status: 400 });
    }

    const result = await createPassFromCredit(base44.asServiceRole, {
      ownerId: user.id,
      ownerEmail: user.email,
      passType,
      label,
      packageId: body?.packageId || null,
    });

    if (result.error) {
      return Response.json({ error: result.error }, { status: 400 });
    }

    return Response.json({ ok: true, code: result.code, passType, remaining: result.remaining });
  } catch (error) {
    console.error('generate-pass-code error', error?.message || error);
    return Response.json({ error: error?.message || 'Could not generate pass code.' }, { status: 500 });
  }
}