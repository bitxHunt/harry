import { Link } from "@tanstack/react-router";
import { usePageTitle } from "@/hooks/usePageTitle";
import { BrushArrow } from "./brush-arrow";
import { PaperPage } from "./paper-page";

export const NotFound = () => {
  usePageTitle("Page not found");
  return (
    <PaperPage>
      <h1 className="mt-[18vh] text-[clamp(38px,6vw,62px)] leading-tight text-balance">This page is not in the journal</h1>
      <p className="mt-4">The address may be old or mistyped.</p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center gap-2.5 bg-ink px-[18px] py-2 font-extrabold text-cream hover:bg-red"
      >
        <BrushArrow back className="w-[30px]" />
        Home
      </Link>
    </PaperPage>
  );
};
