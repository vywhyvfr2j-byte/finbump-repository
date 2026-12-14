import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { secrets } from "base44:runtime";
import { PRODUCTS } from "../../shared/familyPackages.ts";

// Grants access for an Apple in-app purchase. The store's answer is never
// trusted on its own: the transaction is looked up again through Apple's App
// Store Server API with this app's own credentials, and only a transaction that
// Apple confirms (right bundle, right product, not revoked, still in date) is
// granted. Mirrors the ids in src/lib/appStoreProducts.js — change both together
// with the ids created in App Store Connect.
const STORE_TO_PRODUCT: Record<string, string> = {
  "finbump.basic.annual": "keepsake-basic-yearly",
  "finbump.basic.lifetime": "keepsake-basic-lifetime",
  "finbump.premium.annual": "keepsake-premium-yearly",
  "finbump.premium.lifetime": "keepsake-premium-lifetime",
};

const STORE_API = "https://api.storekit.itunes.apple.com";

function b64urlFromBytes(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const b64urlFromString = (value: string) =>
  b64urlFromBytes(new TextEncoder().encode(value));

// Apple's signed payloads are JWS; the middle segment is the transaction itself.
function decodePayload(jws: string): Record<string, any> {
  const part = (jws || "").split(".")[1];
  if (!part) throw new Error("Signed transaction is malformed");
  const padded = part
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(part.length / 4) * 4, "=");
  return JSON.parse(atob(padded));
}

function pemToPkcs8(pem: string): Uint8Array {
  const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const raw = atob(body);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function appStoreToken(args: {
  issuerId: string;
  keyId: string;
  privateKey: string;
  bundleId: string;
}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = b64urlFromString(
    JSON.stringify({ alg: "ES256", kid: args.keyId, typ: "JWT" }),
  );
  const payload = b64urlFromString(
    JSON.stringify({
      iss: args.issuerId,
      iat: now,
      exp: now + 300,
      aud: "appstoreconnect-v1",
      bid: args.bundleId,
    }),
  );
  const signingInput = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToPkcs8(args.privateKey),
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      new TextEncoder().encode(signingInput),
    ),
  );
  return `${signingInput}.${b64urlFromBytes(signature)}`;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const issuerId = secrets.get("APP_STORE_ISSUER_ID");
    const keyId = secrets.get("APP_STORE_KEY_ID");
    const privateKey = secrets.get("APP_STORE_PRIVATE_KEY");
    const bundleId = secrets.get("APP_STORE_BUNDLE_ID");
    if (!issuerId || !keyId || !privateKey || !bundleId) {
      console.error("verify-app-store-purchase: App Store credentials are not configured");
      return Response.json(
        { error: "App Store purchases are not configured yet" },
        { status: 503 },
      );
    }

    const body = await req.json().catch(() => ({}));
    let transactionId =
      typeof body?.transactionId === "string" ? body.transactionId : null;
    if (!transactionId && typeof body?.signedTransaction === "string") {
      try {
        transactionId = decodePayload(body.signedTransaction)?.transactionId ?? null;
      } catch (err) {
        console.error("verify-app-store-purchase: could not read the signed transaction", err);
      }
    }
    if (!transactionId) {
      return Response.json({ error: "No transaction to verify" }, { status: 400 });
    }

    const token = await appStoreToken({ issuerId, keyId, privateKey, bundleId });
    const lookup = await fetch(
      `${STORE_API}/inApps/v1/transactions/${encodeURIComponent(transactionId)}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!lookup.ok) {
      const detail = await lookup.text();
      console.error("verify-app-store-purchase: Apple lookup failed", lookup.status, detail);
      return Response.json(
        { error: "Apple could not confirm that purchase" },
        { status: 402 },
      );
    }
    const { signedTransactionInfo } = await lookup.json();
    const tx = decodePayload(signedTransactionInfo);

    if (tx.bundleId !== bundleId) {
      console.error("verify-app-store-purchase: bundle mismatch", {
        expected: bundleId,
        got: tx.bundleId,
      });
      return Response.json({ error: "That purchase belongs to another app" }, { status: 400 });
    }
    const productId = STORE_TO_PRODUCT[tx.productId];
    const product = productId ? PRODUCTS[productId] : null;
    if (!product) {
      console.error("verify-app-store-purchase: unknown product", tx.productId);
      return Response.json({ error: "That product is not sold here" }, { status: 400 });
    }
    if (tx.revocationDate) {
      return Response.json({ error: "That purchase was refunded" }, { status: 409 });
    }

    const lifetime = product.lifetime === true;
    const expiryMs = Number(tx.expiryDate);
    if (!lifetime && (!expiryMs || expiryMs <= Date.now())) {
      return Response.json(
        { error: "That subscription is not active" },
        { status: 402 },
      );
    }

    const ledgerKey = `appstore:${tx.transactionId}`;
    const existing = await base44.asServiceRole.entities.Base44Purchase.filter({
      orderId: ledgerKey,
    });
    const rows = Array.isArray(existing) ? existing : existing?.items ?? [];
    if (rows.length) {
      return Response.json({
        success: true,
        alreadyGranted: true,
        tier: product.tier,
        lifetime,
      });
    }

    const grant: Record<string, any> = { plan: product.tier };
    if (lifetime) {
      grant.lifetimeTier = product.lifetimeTier;
      grant.passExpiresAt = null;
    } else {
      grant.passExpiresAt = new Date(expiryMs).toISOString();
    }
    await base44.asServiceRole.entities.User.update(user.id, grant);

    await base44.asServiceRole.entities.Base44Purchase.create({
      checkoutSessionId: ledgerKey,
      orderId: ledgerKey,
      status: "paid",
      appUserId: user.id,
      buyerEmail: user.email,
      productId,
      productName: product.name,
      quantity: 1,
      amount: product.price,
      amountDueNow: product.price,
      currency: product.currency || "USD",
      trialIncluded: false,
      ...(lifetime ? {} : { subscriptionId: tx.originalTransactionId }),
      paidAt: new Date().toISOString(),
    });

    return Response.json({ success: true, tier: product.tier, lifetime });
  } catch (error) {
    console.error("verify-app-store-purchase failed", error);
    return Response.json({ error: "Could not verify that purchase" }, { status: 500 });
  }
}