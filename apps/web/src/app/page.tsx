/**
 * Root page — redirects to dashboard or login based on auth state.
 * The actual dashboard is in (dashboard)/page.tsx.
 * The auth pages are in (auth)/login/page.tsx and (auth)/register/page.tsx.
 *
 * Since Next.js route groups (dashboard) and (auth) both live at the root,
 * this file acts as the default catch-all route at '/'.
 * The (dashboard) group handles '/' when auth passes.
 */
export { default } from './(dashboard)/page';

