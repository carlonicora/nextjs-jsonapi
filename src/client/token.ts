"use client";

import { getCookie } from "cookies-next";
import { getTokenHandler } from "../features/auth/config";

/**
 * Get the authentication token from cookies (client-side only)
 */
export async function getClientToken(): Promise<string | undefined> {
  return await getCookie("token");
}

/** The message a call fails with when the sign-in expired and could not be renewed. */
export const TOKEN_EXPIRED_MESSAGE = "Token expired";

export type RenewResult = "renewed" | "signedOut" | "unreachable";

/** Seconds before `exp` at which a token counts as expiring (same window as the app's proxy). */
const EXPIRY_WINDOW_SECONDS = 300;

/** JWT exp past or within 300 s. Missing or undecodable → false. */
export function isTokenExpiring(token?: string): boolean {
  if (!token) return false;
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return false;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (typeof payload?.exp !== "number") return false;
    return payload.exp - Math.floor(Date.now() / 1000) < EXPIRY_WINDOW_SECONDS;
  } catch {
    return false;
  }
}

/**
 * fetch(path, { cache: "no-store", credentials: "same-origin" }). true = answered, false = fetch threw.
 *
 * The one `fetch` outside `callApi()`: a GET of a public page of the web app itself, not an API
 * call, so the app's proxy renews the `token` cookie. Used by the offline queue's
 * `refreshSession` (Carlo's decision, 2026-11-01) and by `renewClientToken` (Carlo's decision,
 * 2026-11-28, session token renewal spec, "reuse the middleware").
 */
export async function fetchSameOrigin(path: string): Promise<boolean> {
  try {
    await fetch(path, { cache: "no-store", credentials: "same-origin" });
    return true;
  } catch {
    return false;
  }
}

/** The configured renewal path, or undefined. Reads getTokenHandler()?.renewPath. */
export function getRenewPath(): string | undefined {
  return getTokenHandler()?.renewPath;
}

let renewal: Promise<RenewResult> | null = null;
let reloaded = false;
let signedInRequestSent = false;

async function runRenewal(path: string): Promise<RenewResult> {
  const before = await getClientToken();
  const answered = await fetchSameOrigin(path);
  const after = await getClientToken();
  if (after && after !== before) return "renewed";
  if (!answered) return "unreachable";
  if (!after) return "signedOut";
  return "unreachable";
}

/**
 * Renews the `token` cookie with one same-origin GET of the configured `renewPath`: the app's
 * middleware renews the cookie on the way. One in-flight renewal per page; concurrent callers
 * share it. Outcome: changed token → renewed; fetch threw → unreachable; no cookie → signedOut;
 * same token → unreachable. Without renewPath → "unreachable".
 */
export async function renewClientToken(): Promise<RenewResult> {
  const path = getRenewPath();
  if (!path) return "unreachable";
  if (!renewal) {
    renewal = (async () => {
      try {
        return await runRenewal(path);
      } finally {
        renewal = null;
      }
    })();
  }
  return renewal;
}

/** window.location.reload() at most once per page. */
export function reloadForSignIn(): void {
  if (reloaded) return;
  reloaded = true;
  window.location.reload();
}

/** Remember that this page sent a call with the cookie token / read it. */
export function noteSignedInRequest(): void {
  signedInRequestSent = true;
}

export function hasSentSignedInRequest(): boolean {
  return signedInRequestSent;
}

/** Socket handshake token: cookie, else fallback; renewed first when expiring. */
export async function resolveSocketToken(fallback: string): Promise<string> {
  const token = (await getClientToken()) || fallback;
  if (!isTokenExpiring(token) || !getRenewPath()) return token;

  const result = await renewClientToken();
  if (result === "renewed") return (await getClientToken()) ?? token;
  if (result === "signedOut") reloadForSignIn();
  return token;
}
