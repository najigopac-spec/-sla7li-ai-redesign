import { ARABIC_SEARCH_FROM, ARABIC_SEARCH_MARKS, ARABIC_SEARCH_TO, normalizeArabic } from "./arabic";

export interface SearchTable {
  /** Trusted application identifiers, never user-entered SQL fragments. */
  table: string;
  columns: readonly string[];
  schema?: string;
}
const identifier = (name: string) => `"${name.replace(/"/gu, '""')}"`;
const literal = (text: string) => `'${text.replace(/'/gu, "''")}'`;
const tableName = ({ schema = "public", table }: SearchTable) => `${identifier(schema)}.${identifier(table)}`;

/** Read-only capability probe, suitable for a project's Neon dev/prod connection. */
export const ARABIC_SEARCH_CAPABILITIES_SQL = `SELECT
  current_setting('server_encoding') AS encoding,
  (SELECT datctype FROM pg_database WHERE datname = current_database()) AS locale,
  EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_trgm') AS trigrams_available,
  EXISTS (SELECT 1 FROM pg_ts_config WHERE cfgname = 'arabic') AS arabic_config;`;
export const ARABIC_TRIGRAM_PROBE_SQL = "SELECT cardinality(show_trgm('الرياض')) > 0 AS arabic_trigrams;";

/**
 * Explicit migration for a NEW project table, not a platform schema migration.
 * pg_catalog.simple exists on stock Postgres and Neon; no assumed arabic config.
 * Both generated expressions use the source columns (PG disallows generated-on-generated).
 * Apply through the project's normal migration runner, once, in a transaction.
 */
export function arabicSearchMigration(table: SearchTable): string[] {
  const source = table.columns.length
    ? table.columns.map((name) => `coalesce(${identifier(name)}::text, '')`).join(" || ' ' || ") : "''";
  const normalized = `public.codeyy_normalize_arabic(${source})`;
  return [
    "CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;",
    `CREATE OR REPLACE FUNCTION public.codeyy_normalize_arabic(input text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE RETURNS NULL ON NULL INPUT
SET search_path = pg_catalog AS $codeyy$
  SELECT btrim(regexp_replace(lower(regexp_replace(
    translate(normalize(input, NFKC), ${literal(ARABIC_SEARCH_FROM)}, ${literal(ARABIC_SEARCH_TO)}),
    ${literal(ARABIC_SEARCH_MARKS)}, '', 'g')), '[[:space:]]+', ' ', 'g'));
$codeyy$;`,
    `ALTER TABLE ${tableName(table)}
  ADD COLUMN codeyy_search_text text GENERATED ALWAYS AS (${normalized}) STORED,
  ADD COLUMN codeyy_search_vector tsvector GENERATED ALWAYS AS (to_tsvector('pg_catalog.simple'::regconfig, ${normalized})) STORED;`,
    // PostgreSQL picks unique index names, including for long/quoted table identifiers.
    `CREATE INDEX ON ${tableName(table)} USING gin (codeyy_search_vector);`,
    `CREATE INDEX ON ${tableName(table)} USING gin (codeyy_search_text public.gin_trgm_ops);`,
  ];
}

/** A parameterized query usable with pg, postgres.js, or a Neon adapter. */
export function arabicSearchQuery(table: Pick<SearchTable, "table" | "schema">, input: string,
  options: { limit?: number; offset?: number } = {}): { text: string; values: [string, string, number, number] } {
  const normalized = normalizeArabic(input);
  const pattern = `%${normalized.replace(/[\\%_]/gu, "\\$&")}%`;
  const limit = Number.isFinite(options.limit) ? Math.max(1, Math.trunc(options.limit!)) : 20;
  const offset = Number.isFinite(options.offset) ? Math.max(0, Math.trunc(options.offset!)) : 0;
  return {
    text: `SELECT document.*, ts_rank_cd(codeyy_search_vector, websearch_to_tsquery('pg_catalog.simple', $1)) AS search_rank
FROM ${tableName({ ...table, columns: [] })} AS document
WHERE $1 <> '' AND (
  codeyy_search_vector @@ websearch_to_tsquery('pg_catalog.simple', $1)
  OR codeyy_search_text LIKE $2 ESCAPE E'\\\\'
  OR codeyy_search_text OPERATOR(public.%) $1
  OR $1 OPERATOR(public.<%) codeyy_search_text
)
ORDER BY search_rank DESC, public.similarity(codeyy_search_text, $1) DESC, codeyy_search_text ASC
LIMIT $3 OFFSET $4;`,
    values: [normalized, pattern, limit, offset],
  };
}
