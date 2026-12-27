import type { ReactNode } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArticlePage } from "@/components/articles/article-page";
import { BriskWalk } from "@/components/articles/brisk-walk";
import { FoundingClub } from "@/components/articles/founding-school-club";
import { articles } from "@/data";

const texts: Partial<Record<string, ReactNode>> = {
  "founding-school-club": <FoundingClub />,
  "brisk-walk": <BriskWalk />,
};

const ArticleRoute = () => {
  const { article } = Route.useLoaderData();
  return (
    <ArticlePage key={article.slug} article={article}>
      {texts[article.slug]}
    </ArticlePage>
  );
};

export const Route = createFileRoute("/articles/$slug")({
  loader: ({ params }) => {
    const article = articles.find((entry) => entry.slug === params.slug);
    if (!article) throw notFound();
    return { article };
  },
  component: ArticleRoute,
});
