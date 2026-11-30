import type { APIRoute } from "astro";
import { AstroAuth } from "auth-astro/server";

export const prerender = false;

const { GET: authGET, POST: authPOST } = AstroAuth();

// auth-astro returns nothing for unknown actions; answer 400 like next-auth did.
const badRequest = () => new Response("Bad request.", { status: 400, headers: { "content-type": "text/plain; charset=utf-8" } });

export const GET: APIRoute = async (ctx) => {
  const res = await authGET(ctx);
  if (!res) return badRequest();
  // next-auth answered an empty session with {}, Auth.js answers null.
  if (ctx.url.pathname === "/api/auth/session" && res.status === 200) {
    const body = await res.text();
    return new Response(body.trim() === "null" ? "{}" : body, { status: res.status, headers: res.headers });
  }
  return res;
};
export const POST: APIRoute = async (ctx) => (await authPOST(ctx)) ?? badRequest();
