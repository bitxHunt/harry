import { createFileRoute, redirect } from "@tanstack/react-router";

// The list of articles is a section of the home page.
export const Route = createFileRoute("/articles/")({
  beforeLoad: () => {
    throw redirect({ to: "/", hash: "articles", replace: true });
  },
});
