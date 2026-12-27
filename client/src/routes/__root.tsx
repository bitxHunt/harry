import { lazy, Suspense } from "react";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { NotFound } from "@/components/shared/not-found";

// Devtools only in development, so they never ship to production.
const RouterDevtools = import.meta.env.DEV
  ? lazy(() => import("@tanstack/react-router-devtools").then((m) => ({ default: m.TanStackRouterDevtools })))
  : () => null;

// Last resort if a whole route crashes: plain text, never a raw stack trace.
const RouteError = () => (
  <section className="mx-auto max-w-2xl px-5 py-24">
    <p>Something on this page broke.</p>
    <p className="mt-2">
      Refresh to try again, or <a className="text-red underline underline-offset-4" href="/">go back home</a>.
    </p>
  </section>
);

const RootLayout = () => (
  <>
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ink focus:px-3 focus:py-2 focus:text-cream">
      Skip to content
    </a>
    <main id="main">
      <Outlet />
    </main>
    <Suspense fallback={null}>
      <RouterDevtools />
    </Suspense>
  </>
);

export const Route = createRootRoute({
  component: RootLayout,
  errorComponent: RouteError,
  notFoundComponent: NotFound,
});
