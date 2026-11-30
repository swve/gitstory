import { useEffect, useState } from "react";
import { signOut as authSignOut } from "auth-astro/client";

export interface Session {
  user?: { name?: string | null; email?: string | null; image?: string | null };
  expires?: string;
  accessToken?: string;
}

type SessionState =
  | { data: null; status: "loading" }
  | { data: Session; status: "authenticated" }
  | { data: null; status: "unauthenticated" };

// Same contract as next-auth/react's useSession (without a provider).
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ data: null, status: "loading" });
  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data && Object.keys(data).length) setState({ data, status: "authenticated" });
        else setState({ data: null, status: "unauthenticated" });
      })
      .catch(() => active && setState({ data: null, status: "unauthenticated" }));
    return () => {
      active = false;
    };
  }, []);
  return state;
}

// Like next-auth's signIn(): with no provider, go to the built-in sign-in page.
export function signIn(provider?: string) {
  const params = new URLSearchParams({ callbackUrl: window.location.href });
  window.location.href = provider ? `/api/auth/signin/${provider}?${params}` : `/api/auth/signin?${params}`;
}

export function signOut() {
  return authSignOut();
}
