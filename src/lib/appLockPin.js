// The app lock is a convenience screen in front of an already signed-in
// session: it keeps a casual snooper out of an open phone. It is deliberately
// not described as data protection — the account sign-in is what protects the
// vault. The PIN itself is never stored: only a salted, slow PBKDF2 digest, so
// reading the stored value does not reveal the PIN.
const PIN_KEY = 'ks_applock_pin_hash';
const ON_KEY = 'ks_applock_on';
const ITERATIONS = 600000;

const toHex = (buf) =>
  Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');

async function sha256(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return toHex(h);
}

async function derive(pin, saltHex, iterations) {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g).map((b) => parseInt(b, 16)));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits);
}

export function isAppLockSet() {
  try {
    return localStorage.getItem(ON_KEY) === '1' && !!localStorage.getItem(PIN_KEY);
  } catch {
    return false;
  }
}

export async function setAppLockPin(pin) {
  const saltHex = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await derive(pin, saltHex, ITERATIONS);
  localStorage.setItem(PIN_KEY, JSON.stringify({ v: 2, salt: saltHex, iterations: ITERATIONS, hash }));
  localStorage.setItem(ON_KEY, '1');
}

export function clearAppLockPin() {
  localStorage.removeItem(PIN_KEY);
  localStorage.removeItem(ON_KEY);
}

export async function verifyAppLockPin(pin) {
  let raw;
  try {
    raw = localStorage.getItem(PIN_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;

  // A digest saved by an earlier version was an unsalted SHA-256 string. Accept
  // it once so nobody is locked out of their own app, then upgrade it in place.
  if (!raw.trim().startsWith('{')) {
    if ((await sha256(pin)) !== raw) return false;
    await setAppLockPin(pin);
    return true;
  }

  let stored;
  try {
    stored = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!stored?.salt || !stored?.hash) return false;

  const hash = await derive(pin, stored.salt, stored.iterations || ITERATIONS);
  return hash === stored.hash;
}