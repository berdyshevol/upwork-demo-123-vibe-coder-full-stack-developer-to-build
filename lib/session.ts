// Dependency-free so it can be imported from both Node route handlers and the
// Edge middleware (which cannot pull in node:crypto / next/headers).
export const SESSION_COOKIE = "mns_session";
