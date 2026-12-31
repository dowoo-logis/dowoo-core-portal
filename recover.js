// Redirect fallback paths (e.g., Supabase Site URL with trailing http://localhost:3000)
// cleanly back to /dowoo-core-portal/ while preserving OAuth hash/query parameters.
const targetBase = `${window.location.origin}/dowoo-core-portal/`;
const search = window.location.search || "";
const hash = window.location.hash || "";
window.location.replace(`${targetBase}${search}${hash}`);
