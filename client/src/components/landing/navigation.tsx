import { navigation, profile } from "@/data";
import styles from "./navigation.module.css";

export const Navigation = () => (
  <nav aria-label="Main" className={styles.nav}>
    <a href="#top" aria-label={`${profile.nickname}, home`} className={styles.logo}>
      {profile.nickname[0]}
    </a>
    <ul className={styles.links}>
      {navigation.map((link) => (
        <li key={link.href} className={link.onPhones ? undefined : "max-[640px]:hidden"}>
          <a href={link.href} className={styles.link}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  </nav>
);
