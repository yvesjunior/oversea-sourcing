// The security headers every response of the app carries (2026-12-28).
//
// Measured before this existed: the home page answered with none — no HSTS,
// no protection against framing, no content-type guard. Set here, on the
// one function every rendered response passes through (src/server.ts),
// rather than at the proxy: the same headers then hold in dev, on the VM's
// own port and behind Cloudflare.
//
// NOT here: a full Content-Security-Policy. Restricting scripts and styles
// needs a nonce on every inline script the framework emits; done wrong it
// blanks the site. `frame-ancestors` is the one directive that restricts
// nothing the pages do, so it is the one that ships.

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  // Browsers that have seen the site over HTTPS refuse plain HTTP for a
  // year. Ignored by browsers on a plain-HTTP response (localhost, the LAN
  // address), so it is safe to send always. No `includeSubDomains`: nothing
  // here knows what else lives under the domain.
  "Strict-Transport-Security": "max-age=31536000",
  // A file is what its content type says, never what it looks like.
  "X-Content-Type-Options": "nosniff",
  // Other sites learn the origin a visitor came from, never the page.
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // The site is shown inside no other site's frame (clickjacking). Both
  // spellings: the header older browsers know, and its successor.
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "frame-ancestors 'self'",
  // Device features the product does not use are closed to every script.
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

/** The same response, with every header above it does not already set. */
export function withSecurityHeaders(response: Response): Response {
  const missing = Object.entries(SECURITY_HEADERS).filter(([name]) => !response.headers.has(name));
  try {
    for (const [name, value] of missing) response.headers.set(name, value);
    return response;
  } catch {
    // A response built by the platform (`Response.redirect`, a fetched one)
    // has headers that cannot be written: copy it, then set them.
    const copy = new Response(response.body, response);
    for (const [name, value] of missing) copy.headers.set(name, value);
    return copy;
  }
}
