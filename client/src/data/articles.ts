export interface Article {
  /** the last part of its address, /articles/… */
  slug: string;
  title: string;
  date: string;
  readTime: string;
  excerpt: string;
}

// Newest first. The full texts live in components/articles.
export const articles: Article[] = [
  {
    slug: "founding-school-club",
    title: "Founding a School Club",
    date: "Mar 2025",
    readTime: "6 min read",
    excerpt:
      "How an iOS development club at Singapore Polytechnic went from an idea to workshops and competitions in under a year.",
  },
  {
    slug: "brisk-walk",
    title: "Brisk Walk Activities",
    date: "Jan 2025",
    readTime: "4 min read",
    excerpt: "Organising brisk walks for seniors, and what they taught about patience, empathy and planning.",
  },
];
