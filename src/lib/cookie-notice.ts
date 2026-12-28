// The cookie notice (2026-12-28): one cookie that remembers it was closed.
//
// The site sets only cookies it needs to work, so the notice informs and
// asks nothing: there is no choice to store, only "seen". Pure and
// client-safe, like the language and theme cookies it sits beside.

export const COOKIE_NOTICE_COOKIE = "osi-cookie-notice";
const COOKIE_NOTICE_MAX_AGE = 60 * 60 * 24 * 365;

/** Read from a raw Cookie header (server) or `document.cookie` (client). */
export function cookieNoticeDismissed(cookie: string | null | undefined): boolean {
  return (cookie ?? "").split(";").some((part) => part.trim() === `${COOKIE_NOTICE_COOKIE}=1`);
}

export function dismissCookieNotice(): void {
  document.cookie = `${COOKIE_NOTICE_COOKIE}=1; path=/; max-age=${COOKIE_NOTICE_MAX_AGE}; samesite=lax`;
}
