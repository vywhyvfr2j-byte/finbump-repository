// Whether the app asks anyone to pay. It follows the plan gate switch in
// AppConfig (planGateEnabled): while the gate is off, no upgrade or subscribe
// button that leads to the plans page is shown, so nobody is asked to pay at a
// moment the app is open to everyone. Accounts named in
// AppConfig.gateTesterEmails still see the asks while the gate is off, so the
// paywall and a purchase can be tested end to end.
//
// AppHealthContext hands the live values in; until they arrive the asks stay
// hidden, which is the safe default.
let gate = { enabled: false, tester: false };

export function setPlanGateState(next) {
  gate = { enabled: next?.enabled === true, tester: next?.tester === true };
}

export function paymentAsksPaused() {
  return !(gate.enabled || gate.tester);
}