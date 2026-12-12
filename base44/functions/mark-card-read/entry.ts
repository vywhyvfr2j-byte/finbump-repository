import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Marks a received card as read by its recipient. Runs as service role because
// the Card entity's update RLS is creator-only — a recipient cannot update the
// record directly. This narrow endpoint verifies the caller is the intended
// recipient before stamping readAt, so only the recipient can mark their own
// incoming cards read.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const cardId = String(body.cardId || '').trim();
    if (!cardId) return Response.json({ error: 'cardId is required' }, { status: 400 });

    const card = await base44.asServiceRole.entities.Card.get(cardId);
    if (!card) return Response.json({ error: 'Card not found' }, { status: 404 });
    if (String(card.recipientUserId) !== String(user.id)) {
      return Response.json({ error: 'Not your card' }, { status: 403 });
    }

    let readAt = card.readAt;
    let firstOpen = false;
    if (!readAt) {
      readAt = new Date().toISOString();
      await base44.asServiceRole.entities.Card.update(cardId, { readAt });
      firstOpen = true;
    }

    // Close the loop for the sender. A card that is opened and never mentioned
    // makes sending feel one-way, and the sender is the person whose next card
    // this decides. Only the first open notifies, and never when the sender is
    // the recipient. A failed email must never stop the card being marked read.
    if (firstOpen && card.created_by_id && String(card.created_by_id) !== String(user.id)) {
      try {
        const sender = await base44.asServiceRole.entities.User.get(card.created_by_id);
        if (sender?.email) {
          const OCCASION_LABELS = {
            birthday: 'birthday',
            anniversary: 'anniversary',
            prayer: 'prayer',
            getwell: 'get well',
            graduation: 'graduation',
            thankyou: 'thank you',
            thinking: 'thinking of you',
            justbecause: 'just because',
          };
          const personName = (card.personName || card.recipientEmail || user.full_name || 'Someone').trim();
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: sender.email,
            template_name: 'CardOpened',
            category: 'transactional',
            variables: {
              person_name: personName,
              occasion_label: OCCASION_LABELS[card.occasion] || 'just because',
            },
          });
        }
      } catch (notifyError) {
        console.error('mark-card-read: sender notification failed', notifyError?.message || notifyError);
      }
    }

    return Response.json({ ok: true, readAt });
  } catch (error) {
    console.error('mark-card-read failed:', error?.message || error);
    return Response.json({ error: error?.message || 'Internal error' }, { status: 500 });
  }
}