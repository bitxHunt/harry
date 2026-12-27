// Name, intro, contact details and links.

export const profile = {
  name: "Thiha Swan Htet",
  // as written on the landing page, one line each
  nameLines: ["Thiha", "Swan Htet"],
  nickname: "Harry",
  handle: "harry",
  host: "arch",
  location: "Singapore",
  intro:
    "Call me Harry. Computer science student at NUS, building web apps and the cloud setup behind them, and teaching students to code.",
  status: "Open to Summer 2027 internships.",
  cv: "https://tsh-profile.s3.ap-southeast-1.amazonaws.com/Thiha_Swan_Htet_CV.pdf",
  email: "tsh.harry.dev@gmail.com",
  github: "https://github.com/bitxHunt",
  linkedin: "https://www.linkedin.com/in/thiha-swan-htet-tsh/",
  socials: [
    { label: "GitHub", href: "https://github.com/bitxHunt" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/thiha-swan-htet-tsh/" },
  ],
};

// Small Burmese touches (hero greeting, fastfetch "from" line, footer sign-off).
// Set to false to remove all of them in one place.
export const culture = { myanmar: true };

// Rendered like `fastfetch` output in the About section.
export const fetchInfo: [string, string][] = [
  ["os", "Arch Linux x86_64"],
  ["wm", "Hyprland (HyDE)"],
  ["shell", "zsh"],
  ["editor", "vim"],
  ["terminal", "kitty"],
  ["study", "Computer Science @ NUS"],
  ...(culture.myanmar ? ([["from", "Myanmar · မြန်မာ"]] as [string, string][]) : []),
  ["langs", "TypeScript · Java · Python · SQL"],
  ["uptime", "building since 2023"],
];
