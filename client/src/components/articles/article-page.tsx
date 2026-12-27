import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BrushArrow } from "@/components/shared/brush-arrow";
import { PaperPage } from "@/components/shared/paper-page";
import type { Article } from "@/data";
import { usePageTitle } from "@/hooks/usePageTitle";
import styles from "./article-page.module.css";

interface ArticlePageProps {
  article: Article;
  children: ReactNode;
}

export const ArticlePage = ({ article, children }: ArticlePageProps) => {
  const heading = useRef<HTMLHeadingElement>(null);
  usePageTitle(article.title);

  // So a keyboard or screen reader starts at the text, not where the link used to be.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  return (
    <>
      <Link to="/" hash="articles" className={styles.back}>
        <BrushArrow back className="w-[30px]" />
        Back
      </Link>
      <PaperPage>
        <article className={styles.article}>
          <p className={styles.when}>
            {article.date}, {article.readTime}
          </p>
          <h1 ref={heading} tabIndex={-1} className={styles.title}>
            {article.title}
          </h1>
          <div className={styles.text}>{children}</div>
        </article>
      </PaperPage>
    </>
  );
};
