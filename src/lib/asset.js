// Resolve a public asset path respecting Vite's configured base URL,
// so the app works whether deployed at the root or a sub-path.
export const asset = (p) => import.meta.env.BASE_URL + String(p).replace(/^\//, "");
