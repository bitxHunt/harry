import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import branchPicture from "@/assets/art/shared/branch-articles.webp";
import { BlossomBranch } from "@/components/shared/blossom-branch";
import { BrushArrow } from "@/components/shared/brush-arrow";
import { DraftingLines } from "@/components/shared/drafting-lines";
import { TornEdge } from "@/components/shared/torn-edge";
import { articles } from "@/data";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import type { Blossom } from "@/lib/petals";
import { RecordPlayer } from "./record-player";
import { Tune } from "./tune";
import styles from "./articles.module.css";

const PICTURE = { src: branchPicture, width: 840, height: 420 };
const BLOSSOMS: Blossom[] = [
  [0.61, 0.18],
  [0.35, 0.79],
  [0.74, 0.83],
  [0.9, 0.44],
];

export const Articles = () => {
  const section = useRef<HTMLElement>(null);
  useAsleepOffScreen(section);
  return (
    <section
      ref={section}
      id="articles"
      className={`bg-paper-sheet ${styles.articles}`}
      aria-labelledby="articles-heading"
    >
      <DraftingLines />
      <TornEdge dark="above" />
      <BlossomBranch picture={PICTURE} blossoms={BLOSSOMS} className={styles.branch} mothClass={styles.moth} />
      <h2 id="articles-heading" className={styles.heading}>
        Articles
      </h2>
      <div className={styles.columns}>
        <RecordPlayer />
        <Tune />
        <ol className={styles.list}>
          {articles.map(({ slug, title, date, readTime, excerpt }) => (
            <li key={slug} className={styles.row}>
              <p className={styles.when}>
                {date}, {readTime}
              </p>
              <h3 className={styles.title}>
                <Link to="/articles/$slug" params={{ slug }} className={styles.link}>
                  {title}
                </Link>
              </h3>
              <p className={styles.excerpt}>{excerpt}</p>
              <span className={styles.more} aria-hidden="true">
                Read article <BrushArrow className={styles.arrow} />
              </span>
            </li>
          ))}
        </ol>
      </div>
      <TornEdge dark="below" />
    </section>
  );
};
