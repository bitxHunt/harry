import { useRef, type ReactNode } from "react";
import { GitHubIcon } from "@/components/shared/github-icon";
import { profile } from "@/data";
import { useAsleepOffScreen } from "@/hooks/useAsleepOffScreen";
import { DocumentIcon, LinkArrow, LinkedInIcon, MailIcon } from "./icons";
import { Pond } from "./pond";
import styles from "./contact.module.css";

const WAYS: { label: string; href: string; icon: ReactNode }[] = [
  { label: profile.email, href: `mailto:${profile.email}`, icon: <MailIcon /> },
  { label: "GitHub", href: profile.github, icon: <GitHubIcon className="size-[23px] flex-none" /> },
  { label: "LinkedIn", href: profile.linkedin, icon: <LinkedInIcon /> },
  { label: "CV", href: profile.cv, icon: <DocumentIcon /> },
];

const YEAR = new Date().getFullYear();

export const Contact = () => {
  const section = useRef<HTMLElement>(null);
  useAsleepOffScreen(section);
  return (
    <footer ref={section} id="contact" className={styles.contact}>
      <Pond />
      <div className={styles.words}>
        <h2 className={styles.heading}>Contact</h2>
        <p className={styles.status}>{profile.status}</p>
        <ul className={styles.ways}>
          {WAYS.map(({ label, href, icon }) => (
            <li key={label}>
              <a href={href} className={styles.way}>
                {icon}
                {label}
                <LinkArrow className={styles.arrow} />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.name}>
        {profile.name}, {YEAR}
      </p>
    </footer>
  );
};
