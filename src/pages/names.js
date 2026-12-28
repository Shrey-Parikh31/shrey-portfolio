// Addresses that open a page of their own. Keep in step with the rewrites in vercel.json.
export const PAGES = ["about", "work", "skills", "resume", "email", "linkedin", "github"];
export const pageOf = (path) => { const name = path.replace(/^\/+|\/+$/g, ""); return PAGES.includes(name) ? name : null; };
