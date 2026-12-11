// Minimal Stripe REST client (fetch only, so it runs on the hosting runtime). Keys are read per call and never leave the server.
const API = "https://api.stripe.com/v1";

type Params = { [key: string]: string | number | boolean | Params | undefined };

export function stripeKeys(): { secret: string; webhook: string } {
  return { secret: process.env["STRIPE_SECRET_KEY"] ?? "", webhook: process.env["STRIPE_WEBHOOK_SECRET"] ?? "" };
}

function flatten(params: Params, prefix: string, out: URLSearchParams): void {
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    const name = prefix ? `${prefix}[${key}]` : key;
    if (typeof value === "object") flatten(value, name, out);
    else out.append(name, String(value));
  }
}

export class StripeError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function stripe<T>(
  method: "GET" | "POST",
  path: string,
  opts: { params?: Params; account?: string; idempotencyKey?: string } = {},
): Promise<T> {
  const { secret } = stripeKeys();
  if (!secret) throw new StripeError("Stripe is not configured", 0);
  const headers: Record<string, string> = { Authorization: `Bearer ${secret}` };
  if (opts.account) headers["Stripe-Account"] = opts.account;
  if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey;
  const body = new URLSearchParams();
  if (opts.params) flatten(opts.params, "", body);
  const init: RequestInit = { method, headers };
  if (method === "POST") {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    init.body = body.toString();
  }
  const res = await fetch(`${API}${path}`, init);
  const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  if (!res.ok || !json) throw new StripeError(json?.error?.message ?? `Stripe request failed (${res.status})`, res.status);
  return json as T;
}

function hex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Verifies a Stripe-Signature header against the raw request body. */
export async function verifyStripeSignature(body: string, header: string, secret: string, nowSeconds: number, toleranceSeconds = 300): Promise<boolean> {
  if (!secret || !header) return false;
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const [k, v] = part.split("=");
    if (k === "t" && v) timestamp = v;
    if (k === "v1" && v) signatures.push(v);
  }
  const t = Number(timestamp);
  if (!Number.isFinite(t) || Math.abs(nowSeconds - t) > toleranceSeconds) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, enc.encode(`${timestamp}.${body}`)));
  return signatures.some((s) => sameString(s, expected));
}
