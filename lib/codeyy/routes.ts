import pages from "./routes.json";

/** The accepted project scope is shared by navigation and authentication. */
export const plannedPages: readonly { route: string; purpose: string }[] = pages;
