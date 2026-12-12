import React from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Share2 } from 'lucide-react';

// One share button for every game: hands the score to the phone's share sheet
// (messages, social apps, anywhere), and copies it when there is no share sheet.
const GAME_URL = 'https://finbump-memory.base44.app/no-ugh';

export default function GameShareButton({ text, label = 'Share your score' }) {
  const { toast } = useToast();

  const share = async () => {
    const message = `${text}\n${GAME_URL}`;
    try {
      if (navigator.share) {
        await navigator.share({ text: message, title: 'No Ugh' });
        return;
      }
      await navigator.clipboard.writeText(message);
      toast({ title: 'Score copied — paste it anywhere' });
    } catch {
      /* the player dismissed the share sheet */
    }
  };

  return (
    <Button onClick={share} variant="outline" className="w-full">
      <Share2 size={14} /> {label}
    </Button>
  );
}