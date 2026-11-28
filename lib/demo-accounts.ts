// Server-only seed contract. The app supplies its own idempotent role/profile assignment.
// Call ensureDemoAccounts(assignRole, authAdapter) in the app's auth handler.
// Better Auth adapter: signIn: async body => (await auth.api.signInEmail({body})).user,
// signUp: body => auth.api.signUpEmail({body}). Local auth uses its existing guard.

export interface DemoAccountIdentity { userId: string; email: string; role: string }
export interface DemoAccountAuthAdapter {
  signIn(input: { email: string; password: string }): Promise<{ id: string; email: string } | null>;
  signUp?(input: { email: string; password: string; name: string }): Promise<unknown>;
  // OWNER_PROD_ACCOUNTS_V1_BEGIN
  // Read the app's persisted role by userId after assignment (not the requested
  // role or a cached session). Apps without a role reader make no success claim.
  readRole?(identity: DemoAccountIdentity): Promise<string | null>;
  // OWNER_PROD_ACCOUNTS_V1_END
}
let seeded: Promise<void> | undefined;

export function ensureDemoAccounts(assignRole: (identity: DemoAccountIdentity) => Promise<void>, authAdapter: DemoAccountAuthAdapter): Promise<void> {
  // OWNER_PROD_ACCOUNTS_V1_BEGIN
  const production = ownerProductionLaunchEnvironment();
  if (production.CODEYY_OWNER_PROD_ACCOUNTS_V1) {
    ownerSeeded ??= seedOwnerProductionAccounts(production, assignRole, authAdapter)
      .catch(() => { console.info("[owner-prod-accounts] seed_unavailable"); });
    // One background attempt per process. Visitors never wait for auth, role,
    // receipt I/O or their timeouts; preview keeps its existing awaited path.
    return Promise.resolve();
  }
  // OWNER_PROD_ACCOUNTS_V1_END
  if (seeded) return seeded;
  seeded = (async () => {
    const raw = previewLaunchEnvironment().DEMO_ACCOUNTS;
    if (!raw) return;
    const accounts: unknown = JSON.parse(raw);
    if (!Array.isArray(accounts)) throw new Error("DEMO_ACCOUNTS must be a server JSON list");
    for (const account of accounts) {
      if (!account || typeof account.role !== "string" || typeof account.email !== "string" || typeof account.password !== "string") throw new Error("Invalid managed demo account");
      const body = { email: account.email, password: account.password };
      // The app auth library owns registration and password hashing. An existing
      // email alone never authorizes assignment: prove the secret by signing in.
      let signedIn = await authAdapter.signIn(body).catch(() => null);
      if (!signedIn) {
        // OWNER_PROD_ACCOUNTS_V1_BEGIN
        // Visible account name only; the assigned role stays exactly account.role.
        const displayName = demoAccountDisplayName(account);
        if (displayName !== account.role) await authAdapter.signUp?.({ ...body, name: `حساب تجربة ${displayName}` }).catch(() => null); else
        // OWNER_PROD_ACCOUNTS_V1_END
        await authAdapter.signUp?.({ ...body, name: `حساب تجربة ${account.role}` }).catch(() => null);
        signedIn = await authAdapter.signIn(body).catch(() => null);
      }
      if (!signedIn?.id || signedIn.email.toLowerCase() !== account.email.toLowerCase()) throw new Error(`DEMO_ACCOUNT_SIGNIN: ${account.role}`);
      await assignRole({ userId: signedIn.id, email: signedIn.email, role: account.role });
    }
  })().catch(error => { seeded = undefined; throw error; });
  return seeded;
}

/** Read the kernel's launch environment, not Next's mutable/inlined process.env.
 * Ordinary env assignments (including next.config.env) do not alter that source.
 * This is not isolation from executable application code: code in this process
 * can replace the fs reader or the helper. Production launchers do not inject
 * these capabilities. Linux only; unavailable provenance grants nothing.
 * Never persist the legacy email override; existing stored roles are unchanged.
 */
function previewLaunchEnvironment(): Record<string, string> {
  try {
    const raw: string = require("node:fs").readFileSync("/proc/self/environ", "utf8");
    const env: Record<string, string> = {};
    for (const entry of raw.split("\0")) {
      const at = entry.indexOf("=");
      if (at > 0) env[entry.slice(0, at)] = entry.slice(at + 1);
    }
    return env.CODEYY_PREVIEW_MODE === "true" && env.NODE_ENV !== "production" ? env : {};
  } catch { return {}; }
}

export function isPreviewDemoAdmin(user: { email?: string | null }): boolean {
  const launch = previewLaunchEnvironment();
  const adminEmail = launch.CODEYY_TEST_ACCOUNT_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail) && user.email?.trim().toLowerCase() === adminEmail;
}
// OWNER_PROD_ACCOUNTS_V1_BEGIN

// Production uses its own launch capability. Mutable process.env and preview
// credentials never authorize this path. Keep the preview implementation above.
let ownerSeeded: Promise<void> | undefined;
function ownerProductionLaunchEnvironment(): Record<string, string> {
  try {
    const raw: string = require("node:fs").readFileSync("/proc/self/environ", "utf8");
    const env: Record<string, string> = {};
    for (const entry of raw.split("\0")) {
      const at = entry.indexOf("=");
      if (at > 0) env[entry.slice(0, at)] = entry.slice(at + 1);
    }
    return env.NODE_ENV === "production" && env.CODEYY_PREVIEW_MODE !== "true" ? env : {};
  } catch { return {}; }
}

async function ownerSeedOperation<T>(operation: () => Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([operation(), new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("owner_seed_timeout")), 5000);
    })]);
  } finally { if (timer) clearTimeout(timer); }
}

async function seedOwnerProductionAccounts(
  env: Record<string, string>,
  assignRole: (identity: DemoAccountIdentity) => Promise<void>,
  authAdapter: DemoAccountAuthAdapter,
): Promise<void> {
  const accounts: unknown = JSON.parse(env.CODEYY_OWNER_PROD_ACCOUNTS_V1);
  if (!Array.isArray(accounts) || !accounts.length || !env.DATABASE_URL || accounts.some(account =>
    !account || typeof account.role !== "string" || !account.role ||
    typeof account.email !== "string" || !account.email ||
    typeof account.password !== "string" || !account.password)) return;
  const { Client } = require("pg") as typeof import("pg");
  const { createHash } = require("node:crypto") as typeof import("node:crypto");
  const client = new Client({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 3000,
    query_timeout: 3000, statement_timeout: 3000 });
  client.on("error", () => {}); // An idle socket failure must not crash the visitor's process.
  try {
    await client.connect();
    await client.query('CREATE TABLE IF NOT EXISTS "_codeyy_owner_prod_accounts_v1" (account_key text PRIMARY KEY, status text NOT NULL)');
    for (const account of accounts) {
      // A durable claim precedes auth side effects. Concurrent workers and later
      // deployments cannot repeat either a completed or an unsuccessful attempt.
      // No password digest, email or role is persisted in this receipt table.
      const key = createHash("sha256").update(`${account.email.toLowerCase()}\0${account.role}`).digest("hex");
      const claim = await client.query('INSERT INTO "_codeyy_owner_prod_accounts_v1" (account_key, status) VALUES ($1, \'attempted\') ON CONFLICT DO NOTHING RETURNING account_key', [key]);
      if (!claim.rows.length) continue;
      try {
        const body = { email: account.email, password: account.password };
        let signedIn = await ownerSeedOperation(() => authAdapter.signIn(body)).catch(() => null);
        if (!signedIn) {
          await ownerSeedOperation(async () => authAdapter.signUp?.({ ...body, name: demoAccountDisplayName(account) })).catch(() => null);
          signedIn = await ownerSeedOperation(() => authAdapter.signIn(body)).catch(() => null);
        }
        if (!signedIn?.id || signedIn.email.toLowerCase() !== account.email.toLowerCase()) {
          await client.query('UPDATE "_codeyy_owner_prod_accounts_v1" SET status = \'unverified\' WHERE account_key = $1', [key]);
          console.info("[owner-prod-accounts] credential_unverified");
          continue;
        }
        const identity = { userId: signedIn.id, email: signedIn.email, role: account.role };
        await ownerSeedOperation(() => assignRole(identity));
        const storedRole = await ownerSeedOperation(async () => authAdapter.readRole?.(identity));
        if (storedRole !== account.role) continue;
        await client.query('UPDATE "_codeyy_owner_prod_accounts_v1" SET status = \'complete\' WHERE account_key = $1', [key]);
      } catch {
        // Keep the durable attempted receipt; never retry on the visitor's next
        // request, never reset credentials, and never surface a seed failure.
        console.info("[owner-prod-accounts] account_unavailable");
      }
    }
  } finally { await client.end().catch(() => {}); }
}

const DEMO_ROLE_NAMES: Record<string, string> = { admin: "المدير", administrator: "المدير", owner: "المالك", staff: "الموظف", employee: "الموظف", customer: "العميل", client: "العميل", user: "المستخدم", member: "العضو" };
/** Visible account name only; the assigned role stays exactly account.role. */
function demoAccountDisplayName(account: { role: string; label?: unknown }): string {
  const declared = typeof account.label === "string" && account.label.trim() ? account.label : account.role;
  const suffixed = /^(.*?\S)\s*\(\s*([A-Za-z][A-Za-z0-9_ -]*?)\s*\)$/u.exec(declared.trim());
  const known = (value: string) => Object.prototype.hasOwnProperty.call(DEMO_ROLE_NAMES, value.trim().toLowerCase());
  if (suffixed && !known(suffixed[2])) return declared;
  const base = suffixed ? suffixed[1].trim() : declared.trim();
  return known(base) ? DEMO_ROLE_NAMES[base.toLowerCase()] : suffixed ? base : declared;
}
// OWNER_PROD_ACCOUNTS_V1_END
