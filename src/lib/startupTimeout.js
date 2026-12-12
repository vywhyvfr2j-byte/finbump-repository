// Startup requests have to end somewhere.
//
// A fetch that never settles is what leaves the app on its loading skeleton with
// no way forward: nothing rejects, so no gate ever moves on and the member (or a
// store reviewer) waits indefinitely. Every call the launch path waits on goes
// through this ceiling, so a stalled request becomes a visible, recoverable
// error instead of a permanent placeholder.
export const STARTUP_TIMEOUT_MS = 15000;

export function withTimeout(promise, ms = STARTUP_TIMEOUT_MS, label = 'Request') {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`${label} timed out`);
      err.isTimeout = true;
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}