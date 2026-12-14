// Helpers for the iOS in-app purchase probe. The bridge's contract is not
// documented anywhere, so nothing here assumes one: it reports what it finds
// and hands back whatever a purchase returns, untouched.

export const PROBE_PRODUCTS = {
  subscription: 'finbump.premium.annual',
  consumable: 'finbump.pass.premium',
};

// A JSON string that never throws on a circular, native or oversized value.
export function safeJson(value) {
  try {
    return JSON.stringify(
      value,
      (_key, v) => {
        if (typeof v === 'function') return `[function ${v.name || 'anonymous'}]`;
        if (typeof v === 'bigint') return `${v}n`;
        return v;
      },
      2,
    );
  } catch {
    return String(value);
  }
}

export function errorInfo(err) {
  if (!err) return 'No error object was thrown.';
  return {
    name: err.name,
    message: err.message,
    code: err.code,
    stack: typeof err.stack === 'string' ? err.stack.split('\n').slice(0, 4).join('\n') : undefined,
  };
}

// Keys, types and function arity. Arity tells us how many arguments the bridge
// expects without having to guess at a call.
export function describeObject(obj) {
  if (!obj) return [];
  return Object.keys(obj).map((key) => {
    let value;
    try {
      value = obj[key];
    } catch {
      return `${key}: [unreadable]`;
    }
    return typeof value === 'function'
      ? `${key}: function (arity ${value.length})`
      : `${key}: ${typeof value}`;
  });
}

// One level into each nested bridge object, so a restore, product-loading or
// redemption method living on a sibling of `iap` is not missed.
export function describeBridge(bridge) {
  if (!bridge) return [];
  const lines = [];
  for (const key of Object.keys(bridge)) {
    let value;
    try {
      value = bridge[key];
    } catch {
      lines.push(`${key}: [unreadable]`);
      continue;
    }
    if (typeof value === 'function') {
      lines.push(`${key}: function (arity ${value.length})`);
    } else if (value && typeof value === 'object') {
      const nested = describeObject(value);
      lines.push(`${key}: object${nested.length ? ` { ${nested.join(', ')} }` : ' {}'}`);
    } else {
      lines.push(`${key}: ${typeof value}`);
    }
  }
  return lines;
}