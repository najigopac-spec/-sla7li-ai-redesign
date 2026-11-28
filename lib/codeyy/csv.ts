/** UTF-8 BOM for Excel; textual formulas stay text, numeric cells stay numeric. */
export function csvText(headers: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const quote = (value: unknown) => {
    let text = value instanceof Date ? value.toISOString() : String(value ?? "");
    if (typeof value === "string" && (/^[\s\uFEFF]*[=+@-]/u.test(text) || /^[\t\r\n]/u.test(text))) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return "\uFEFF" + [headers, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
}
