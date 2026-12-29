export function usePathname() {
  return typeof window === "undefined" ? "/" : window.location.pathname.replace(/\/$/, "") || "/";
}
export function useRouter() {
  return {
    push: (u: string) => { window.location.href = u; },
    replace: (u: string) => { window.location.replace(u); },
    back: () => window.history.back(),
    refresh: () => window.location.reload(),
    pathname: typeof window === "undefined" ? "/" : window.location.pathname,
  };
}
