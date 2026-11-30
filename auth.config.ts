import GitHub from "@auth/core/providers/github";
import { defineConfig } from "auth-astro";
import { env } from "cloudflare:workers";

// Same setup as the old pages/api/auth/[...nextauth].ts (GitHub provider,
// access token copied into the session), served at /api/auth/*.
export default defineConfig({
  secret: env.AUTH_SECRET ?? env.NEXTAUTH_SECRET,
  trustHost: true,
  providers: [
    GitHub({
      clientId: env.GITHUB_ID,
      clientSecret: env.GITHUB_SECRET,
    }),
  ],
  callbacks: {
    // Only allow same-origin redirects (relative paths or this host).
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) return `${baseUrl}${url}`;
      try {
        if (new URL(url).origin === new URL(baseUrl).origin) return url;
      } catch {}
      return baseUrl;
    },
    async jwt({ token, account }) {
      // Persist the OAuth access_token to the token right after signin
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      // Send properties to the client, like an access_token from a provider.
      (session as any).accessToken = token.accessToken as string;
      return session;
    },
  },
  theme: {
    colorScheme: "dark",
    brandColor: "white",
    logo: "../../img/index_logo.png",
  },
});
