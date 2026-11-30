import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";

export const prerender = false;

// The Next.js app had i18n with a single "en" locale, so /en/* served the same
// pages as /*. Leading slashes are collapsed so the target is always a local path.
export const ALL: APIRoute = async (ctx) => {
  const target = "/" + (ctx.params.path ?? "").replace(/^\/+/, "");
  if (/^\/(calendar|commits|api)(\/|$)/.test(target)) {
    return ctx.rewrite(target + ctx.url.search);
  }
  const res = await (env as any).ASSETS.fetch(new URL(target + ctx.url.search, ctx.url.origin));
  if (res.status === 404 || res.status >= 300) {
    const notFound = await (env as any).ASSETS.fetch(new URL("/404.html", ctx.url.origin));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  }
  return res;
};
