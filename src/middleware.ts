import { defineMiddleware } from "astro:middleware";

// Move the styled-components <style data-styled> tags that the islands emit
// during SSR into <head>, like the old _document.tsx ServerStyleSheet did.
async function hoistStyledTags(response: Response) {
  const type = response.headers.get("content-type") || "";
  if (!type.includes("text/html")) return response;
  const html = await response.text();
  const tags: string[] = [];
  const body = html.replace(/<style data-styled[^>]*>[\s\S]*?<\/style>/g, (m) => {
    tags.push(m);
    return "";
  });
  const out = tags.length ? body.replace("</head>", tags.join("") + "</head>") : html;
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(out, { status: response.status, statusText: response.statusText, headers });
}

export const onRequest = defineMiddleware(async (context, next) => {
  return hoistStyledTags(await next());
});
