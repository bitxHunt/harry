import type { ReactNode, SVGProps } from "react";
import type { StyleWithVars } from "@/lib/css-vars";
import { Painting } from "./painting";
import styles from "./card-art.module.css";

// Travel keepsakes around the moth. Each screen shape has its own arrangement, and leaves out
// what it has no room for.

type Spot = [x: number, y: number, scale: number, tilt?: number];

interface Keepsake {
  name: string;
  tilt: number;
  /** how and when it appears */
  enters: "first" | "second" | "stamp1" | "stamp2" | "stamp3" | "stamp4";
  wide?: Spot;
  tall?: Spot;
  /** beside the ring on squarer screens */
  square?: Spot;
  drawing: ReactNode;
}

const Outlined = (props: SVGProps<SVGGElement>) => (
  <g stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" {...props} />
);

interface WordProps {
  x: number;
  y: number;
  size: number;
  spacing: number;
  white?: boolean;
  children: string;
}

const Word = ({ x, y, size, spacing, white, children }: WordProps) => (
  <text x={x} y={y} fontSize={size} letterSpacing={spacing} fill={white ? "#fff" : "currentColor"} className={styles.word}>
    {children}
  </text>
);

const Compass = () => (
  <>
    <Painting of={11} box={[-130.9, -131, 262.3, 262.3]} />
    <g className={styles.directions}>
      <text y="-84">N</text>
      <text y="100">S</text>
      <text x="91" y="8">E</text>
      <text x="-91" y="8">W</text>
    </g>
    <g className={styles.needle}>
      <Painting of={12} box={[-18, -77.4, 35.7, 155]} />
    </g>
    <Painting of={13} box={[-16.6, -16.9, 33.6, 34]} />
  </>
);

const TreasureMap = () => (
  <Outlined>
    <Painting of={14} box={[-138, -98, 276.3, 196.3]} />
    <path
      d="M-66 8C-60 50-20 58 2 34 18 14 30 6 56 26"
      fill="none"
      stroke="var(--color-red)"
      strokeWidth="6"
      strokeDasharray="3 13"
    />
    <Painting of={15} box={[-155.3, -102.6, 311.1, 205.9]} />
  </Outlined>
);

const BoardingTicket = () => (
  <>
    <Outlined>
      <Painting of={18} box={[-132, -72, 264.1, 144.1]} />
      <path d="M57-24V46" strokeDasharray="1 9" fill="none" />
      <Painting of={19} box={[-120, -30, 238.3, 88.6]} />
    </Outlined>
    <Painting of={20} box={[-56.9, -36.4, 98.2, 86.2]} />
    <Word x={-36} y={-40} size={19} spacing={2} white>THAILAND</Word>
    <Word x={96} y={-40} size={17} spacing={1} white>BKK</Word>
    <Word x={-8} y={55} size={12.5} spacing={3}>BANGKOK</Word>
  </>
);

const LuggageTag = () => (
  <>
    <Painting of={21} box={[-127.1, -76.1, 251.3, 138.4]} />
    <g transform="translate(75 6) scale(.46)">
      <Painting of={22} box={[-74.7, -98.3, 162.9, 184]} />
    </g>
    <Word x={-23} y={-11} size={16.5} spacing={0.6}>MYANMAR</Word>
    <Painting of={23} box={[-78, -10, 116.4, 20.3]} />
    <Word x={-22} y={20} size={12.5} spacing={1.4}>THINGYAN</Word>
    <path d="M-60 33H20" stroke="var(--color-ink)" strokeWidth="2" strokeDasharray="3 6" />
  </>
);

const PostageStamp = () => (
  <>
    <Painting of={24} box={[-87, -101, 174.5, 202.5]} />
    <Word x={0} y={64} size={17} spacing={2} white>MALAYSIA</Word>
    <Painting of={25} box={[-60.1, -1.6, 52.7, 51.9]} />
    <g opacity=".72">
      <Painting of={26} box={[17, -102.7, 113.6, 81.5]} />
    </g>
    <g opacity=".8">
      <Word x={58} y={-56} size={17} spacing={1}>KL</Word>
    </g>
  </>
);

const Plane = () => (
  <>
    <path
      d="M-150 66C-100 96-70 40-96 24-122 14-128 56-84 54-54 52-42 34-30 22"
      fill="none"
      stroke="var(--color-ink)"
      strokeWidth="4"
      strokeDasharray="2 11"
      strokeLinecap="round"
    />
    <Painting of={29} box={[-71.7, -51.5, 127.9, 122.9]} />
  </>
);

const Elephant = () => (
  <>
    <Outlined>
      <path d="M-82 2C-98 12-96 30-90 40" fill="none" />
      <path
        d="M-82 70V8C-86-32-46-50-4-50 20-50 34-48 44-40 58-62 92-58 98-30 104-4 94 18 98 40 100 52 110 50 112 40L122 44C120 70 90 72 84 48 82 34 78 24 70 18 64 24 58 24 52 22V70H26V38C8 44-20 44-38 38V70Z"
        fill="var(--color-lite)"
      />
      <path d="M44-38C22-32 20 6 40 16 58 12 62-20 44-38Z" fill="var(--color-ochre)" />
      <path d="M74 20q10 10 22 4" fill="none" strokeWidth="6" />
      <path d="M-58-42C-30-52-6-51 14-48V10H-58Z" fill="var(--color-red)" />
      <path d="M-58-2H14M-48-16l8-10 8 10-8 10zM-22-16l8-10 8 10-8 10z" fill="var(--color-ochre)" strokeWidth="2.5" />
      <path d="M-74 70v-7M-62 70v-7M34 70v-7M44 70v-7" strokeWidth="3" />
    </Outlined>
    <circle cx="78" cy="-28" r="4.5" fill="var(--color-ink)" />
  </>
);

const Harp = () => (
  <Outlined>
    <path d="M-52 34 86-32M-34 36 92-10M-70 32 74-52M-14 38 94 10M-84 30 58-70" strokeWidth="2.4" />
    <path d="M62 52C118 34 112-54 44-92" fill="none" strokeWidth="15" />
    <path d="M62 52C118 34 112-54 44-92" fill="none" stroke="var(--color-ochre)" strokeWidth="7" />
    <path d="M-104 28C-92 78 48 88 82 48 60 34-78 20-104 28Z" fill="var(--color-red)" />
    <path d="M-90 44C-50 62 30 66 66 54" fill="none" stroke="var(--color-ochre)" strokeWidth="4" />
    <path d="M-62 78-74 94H46L34 76" fill="var(--color-ink)" />
    <path d="M60-72v26M78-52v26M92-28v26" stroke="var(--color-red)" strokeWidth="6" />
  </Outlined>
);

const KEEPSAKES: Keepsake[] = [
  { name: "compass", tilt: -14, enters: "first", wide: [755, -395, 1.72], tall: [318, -338, 0.86], drawing: <Compass /> },
  { name: "map", tilt: -9, enters: "first", wide: [-565, 14, 1], tall: [-262, 352, 0.86], drawing: <TreasureMap /> },
  {
    name: "ship",
    tilt: 3,
    enters: "second",
    wide: [684, 66, 1.1],
    tall: [276, 344, 0.74],
    drawing: <Painting of={16} box={[-160, -155.1, 318.5, 288.2]} />,
  },
  {
    name: "spyglass",
    tilt: -13,
    enters: "second",
    wide: [560, -134, 0.74],
    tall: [-318, -330, 0.74, -42],
    drawing: <Painting of={17} box={[-138, -46, 272.3, 92.1]} />,
  },
  {
    name: "Thailand",
    tilt: -8,
    enters: "stamp1",
    wide: [424, -400, 0.92],
    square: [592, -600, 1.02],
    drawing: <BoardingTicket />,
  },
  {
    name: "Myanmar",
    tilt: -7,
    enters: "stamp2",
    wide: [-668, 258, 0.84],
    square: [-606, -250, 1.04],
    drawing: <LuggageTag />,
  },
  {
    name: "Malaysia",
    tilt: 9,
    enters: "stamp3",
    wide: [-462, 254, 0.9],
    square: [-606, 283, 1.08],
    drawing: <PostageStamp />,
  },
  {
    name: "Singapore",
    tilt: -12,
    enters: "stamp4",
    wide: [428, 112, 0.88],
    tall: [300, -772, 0.8],
    square: [610, 175, 1.2],
    drawing: (
      <g opacity=".9">
        <Painting of={27} box={[-104, -103.9, 208.8, 207.9]} />
        <Painting of={28} box={[-109.3, -106.7, 214.6, 213]} />
      </g>
    ),
  },
  { name: "plane", tilt: 0, enters: "second", wide: [236, -446, 0.44], square: [250, -742, 0.9], drawing: <Plane /> },
  {
    name: "kite",
    tilt: 14,
    enters: "second",
    wide: [498, -34, 0.46],
    square: [612, -117, 0.92],
    drawing: <Painting of={30} box={[-122, -108, 244.8, 196.5]} />,
  },
  {
    name: "hibiscus",
    tilt: -8,
    enters: "second",
    wide: [-364, 62, 0.42],
    square: [612, 440, 0.8],
    drawing: <Painting of={31} box={[-99.5, -80.3, 208.1, 172.8]} />,
  },
  { name: "elephant", tilt: 0, enters: "first", square: [592, -376, 1], drawing: <Elephant /> },
  { name: "harp", tilt: -4, enters: "second", square: [-606, 11, 0.88], drawing: <Harp /> },
  {
    name: "tuk-tuk",
    tilt: 0,
    enters: "second",
    wide: [262, 430, 0.42],
    square: [318, 792, 0.68],
    drawing: <Painting of={32} box={[-102.4, -72, 206.3, 151.7]} />,
  },
];

const placement = (tilt: number, spot?: Spot) =>
  spot && `translate(${spot[0]}px, ${spot[1]}px) rotate(${spot[3] ?? tilt}deg) scale(${spot[2]})`;

const arrangement = ({ tilt, wide, tall, square }: Keepsake) => {
  const places = {
    "--wide": placement(tilt, wide),
    "--tall": placement(tilt, tall),
    "--square": placement(tilt, square),
    // a little further out where there is more room beside the ring
    "--roomy": placement(tilt, square && [Math.round(square[0] * 1.2), square[1], square[2] * 1.1]),
  };
  return places as StyleWithVars;
};

export const Keepsakes = () =>
  KEEPSAKES.map((keepsake) => (
    <g key={keepsake.name} className={styles.spot} style={arrangement(keepsake)}>
      <g className={styles[keepsake.enters]}>{keepsake.drawing}</g>
    </g>
  ));
