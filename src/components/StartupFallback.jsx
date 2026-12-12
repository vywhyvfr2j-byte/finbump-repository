import React, { useEffect, useState } from 'react';
import PageSkeleton from '@/components/PageSkeleton';
import StartupRecovery from '@/components/StartupRecovery';

// Every startup gate renders this instead of a bare skeleton, so a slow or stuck
// load always ends somewhere the member can act on. The skeleton covers a normal
// load; if the screen is still waiting after a few seconds, the reason and the
// ways forward appear (try again, or sign out of a session that cannot load),
// and nobody is left on a placeholder indefinitely.
const STALL_MS = 12000;

export default function StartupFallback() {
  const [stalled, setStalled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStalled(true), STALL_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!stalled) return <PageSkeleton />;
  return <StartupRecovery />;
}