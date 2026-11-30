import React, { createContext, useContext, useMemo } from "react";

// Minimal stand-in for the Next.js pages router: the slug comes from the
// Astro route params and navigation is a full page load.
export interface Router {
  query: { slug?: string[] };
  isReady: boolean;
  push: (url: string) => void;
}

const RouterContext = createContext<Router>({
  query: {},
  isReady: true,
  push: (url) => {
    window.location.href = url;
  },
});

export function RouterProvider({ slug, children }: { slug?: string[]; children: React.ReactNode }) {
  const router = useMemo<Router>(
    () => ({
      query: slug ? { slug } : {},
      isReady: true,
      push: (url: string) => {
        window.location.href = url;
      },
    }),
    [slug ? slug.join("/") : ""]
  );
  return <RouterContext.Provider value={router}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}
