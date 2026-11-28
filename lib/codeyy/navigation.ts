import { plannedPages } from "@/lib/codeyy/routes";

/** Only local destinations can survive an authentication round trip. */
export function localDestination(value: string | null | undefined): string | null {
  if (!value || value !== value.trim() || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  const url = new URL(value, "https://app.invalid");
  if (url.origin !== "https://app.invalid") return null;
  return url.pathname + url.search + url.hash;
}

export const navigationPages = plannedPages.filter(page =>
  localDestination(page.route) !== null && !page.route.includes("["));

/** Compare page identity without changing the destination's query, hash or trailing slash. */
function routePathname(destination: string): string {
  return new URL(destination, "https://app.invalid").pathname.replace(/\/+$/u, "") || "/";
}

/** Authentication pages are links in the product, but cannot be return destinations. */
function returnDestination(value: string | null | undefined): string | null {
  const local = localDestination(value);
  const pathname = local && routePathname(local);
  return pathname === "/login" || pathname === "/register" ? null : local;
}

/** Keep a declared dashboard; otherwise use the accepted application's first destination.
 * /account is supplied by the auth overlay when no application destination is declared. */
export function afterAuthentication(search: string): string {
  const next = returnDestination(new URLSearchParams(search).get("next"));
  const destinations = navigationPages.map(page => returnDestination(page.route)).filter((route): route is string => route !== null);
  return next ?? destinations.find(route => routePathname(route) === "/dashboard")
    ?? destinations.find(route => routePathname(route) !== "/") ?? destinations[0] ?? "/account";
}

export function authenticationLink(page: "/login" | "/register", search: string): string {
  const next = returnDestination(new URLSearchParams(search).get("next"));
  return next ? `${page}?${new URLSearchParams({ next })}` : page;
}
