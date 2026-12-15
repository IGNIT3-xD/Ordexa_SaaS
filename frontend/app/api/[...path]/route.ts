import { NextRequest, NextResponse } from "next/server";

/**
 * Same-origin proxy for the Ordexa API.
 *
 * The backend lives on a different site (e.g. *.vercel.app) than the frontend.
 * Auth cookies are set with `SameSite=Strict` + `Secure`, so browsers refuse to
 * send them on cross-site requests. Routing every API call through this handler
 * makes the request first-party, which lets the cookies stick and also lets
 * `proxy.ts` read the `accessToken` cookie.
 */
const API_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

async function forward(
  request: NextRequest,
  ctx: { params: Promise<{ path: string[] }> }
) {
  const { path } = await ctx.params;

  let target: URL;
  try {
    target = new URL(`${API_URL}/${path.join("/")}`);
  } catch (error) {
    console.error(`[api-proxy] Invalid API_URL "${API_URL}":`, error);
    return NextResponse.json(
      {
        status: "error",
        message:
          "Upstream API unavailable. Check that API_URL is configured correctly.",
      },
      { status: 502 }
    );
  }
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.append(key, value);
  });

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");
  headers.delete("transfer-encoding");
  // Let fetch handle encoding so we can stream the body back untouched.
  headers.delete("accept-encoding");

  const method = request.method;
  const hasBody = method !== "GET" && method !== "HEAD";

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: "manual",
    });
  } catch (error) {
    console.error(
      `[api-proxy] Failed to reach upstream ${target.origin} for ${method} /${path.join("/")}:`,
      error
    );
    return NextResponse.json(
      {
        status: "error",
        message:
          "Upstream API unavailable. Check that API_URL is configured correctly.",
      },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (
      key === "content-encoding" ||
      key === "content-length" ||
      key === "transfer-encoding" ||
      key === "set-cookie"
    ) {
      return;
    }
    responseHeaders.set(key, value);
  });

  // Preserve each Set-Cookie separately (headers.get merges them).
  const headersWithCookies = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const setCookies =
    typeof headersWithCookies.getSetCookie === "function"
      ? headersWithCookies.getSetCookie()
      : [upstream.headers.get("set-cookie")].filter((c): c is string => !!c);

  for (const cookie of setCookies) {
    responseHeaders.append("set-cookie", cookie);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export {
  forward as GET,
  forward as POST,
  forward as PUT,
  forward as PATCH,
  forward as DELETE,
  forward as OPTIONS,
  forward as HEAD,
};
