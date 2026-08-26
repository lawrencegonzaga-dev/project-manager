function escapePostgresRegex(value: string) {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

function quotePostgrestValue(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

// PostgREST rewrites every * in LIKE/ILIKE patterns to %, so IMATCH is used
// with an escaped regex to preserve literal substring semantics for all input.
export function literalImatchPattern(value: string) {
  return quotePostgrestValue(escapePostgresRegex(value));
}
