import { NextResponse, type NextRequest } from "next/server";

function createNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function buildContentSecurityPolicy(nonce: string, upgradeInsecure: boolean) {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    `style-src-elem 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "worker-src 'none'",
    "manifest-src 'self'",
  ];

  if (upgradeInsecure) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

export function middleware(request: NextRequest) {
  const nonce = createNonce();
  const isHttps = request.nextUrl.protocol === "https:"
    || request.headers.get("x-forwarded-proto") === "https"
    || process.env.VERCEL === "1";
  const csp = buildContentSecurityPolicy(nonce, isHttps);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Skip API routes, Next static assets, and public files (covered by next.config.ts headers).
      source: "/((?!api|_next/static|_next/image|fonts/|stack-icons/|certification-badges/|case-studies/[^/]+/[^/]+\\.(?:json|webp)$|robots\\.txt|sitemap\\.xml|favicon\\.ico|icon\\.webp|social-preview\\.png|resume2?\\.pdf).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
