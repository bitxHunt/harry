import lanternRed from "@/assets/art/landing/lantern-1.webp";
import lanternGold from "@/assets/art/landing/lantern-2.webp";
import lanternOrange from "@/assets/art/shared/back-to-top.webp";

const PAPERS = [lanternOrange, lanternRed, lanternGold];

export const LANTERN_VIEW_BOX = "-38 -104 76 112";

// A burning paper lantern, for inside an <svg> with the view box above.
export const LanternPicture = ({ paper }: { paper: number }) => (
  <>
    <image href={PAPERS[paper % PAPERS.length]} x="-38" y="-104" width="76" height="112" />
    <path d="M0-19C7-10 6 0 0 0-6 0-7-10 0-19Z" fill="#fff" />
  </>
);
