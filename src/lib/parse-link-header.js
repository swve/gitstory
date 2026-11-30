// Browser-safe drop-in for the "parse-link-header" package (used by
// gitstorykit), which needs Node's url/querystring/process. Same output: an
// object keyed by rel, each entry holding the URL's query params, the link
// attributes and `url`.
const MAXLEN = 2000;

function parseLink(link) {
  try {
    const m = link.match(/<?([^>]*)>(.*)/);
    const linkUrl = m[1];
    const parts = m[2].split(";");
    parts.shift();
    const info = {};
    const query = new URL(linkUrl, "http://localhost").searchParams;
    for (const [k, v] of query) info[k] = v;
    for (const p of parts) {
      const a = p.match(/\s*(.+)\s*=\s*"?([^"]+)"?/);
      if (a) info[a[1]] = a[2];
    }
    info.url = linkUrl;
    return info;
  } catch (e) {
    return null;
  }
}

export default function parseLinkHeader(linkHeader) {
  if (!linkHeader || linkHeader.length > MAXLEN) return null;
  return linkHeader
    .split(/,\s*</)
    .map(parseLink)
    .filter((x) => x && x.rel)
    .reduce((acc, x) => {
      x.rel.split(/\s+/).forEach((rel) => {
        acc[rel] = { ...x, rel };
      });
      return acc;
    }, {});
}
