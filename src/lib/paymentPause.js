// Payment asks are paused until December 20, 2026: while the pause is on, no
// upgrade or subscribe button that leads to the plans / payment page is shown.
// The date check restores the original setup on its own once the date passes,
// so nothing has to be changed back by hand.
const PAUSE_END = new Date('2026-12-20T00:00:00-06:00').getTime();

export function paymentAsksPaused(now = Date.now()) {
  return now < PAUSE_END;
}