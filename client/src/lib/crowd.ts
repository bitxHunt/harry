export type Person = "man" | "woman" | "child" | "rider";

export interface Walker {
  person: Person;
  /** seconds into the first step, so nobody walks in time with anyone else */
  step: number;
  carries?: "basket" | "sunshade";
  /** units behind the person in front */
  behind?: number;
}

export interface Group {
  /** how far along the bridge when the page opens, 0 to 1 */
  at: number;
  /** seconds to cross */
  seconds: number;
  direction: 1 | -1;
  walkers: Walker[];
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const CROWD: Group[] = [
  { at: 0.375, seconds: 290, direction: 1, walkers: [{ person: "man", step: 0 }, { person: "woman", step: 0.4, carries: "sunshade", behind: 17 }] },
  { at: 0.47, seconds: 120, direction: 1, walkers: [{ person: "rider", step: 0 }] },
  { at: 0.62, seconds: 300, direction: 1, walkers: [{ person: "woman", step: 0.2, carries: "basket" }] },
  { at: 0.7, seconds: 300, direction: 1, walkers: [{ person: "man", step: 0.3 }, { person: "child", step: 0.1, behind: 13 }] },
  { at: 0.86, seconds: 290, direction: 1, walkers: [{ person: "woman", step: 0.5 }] },
  { at: 0.14, seconds: 300, direction: 1, walkers: [{ person: "man", step: 0.1 }] },
  { at: 0.3, seconds: 310, direction: -1, walkers: [{ person: "woman", step: 0.3, carries: "sunshade" }] },
  { at: 0.42, seconds: 300, direction: -1, walkers: [{ person: "man", step: 0.5 }, { person: "woman", step: 0.1, behind: 16 }] },
  { at: 0.35, seconds: 130, direction: -1, walkers: [{ person: "rider", step: 0 }] },
  { at: 0.67, seconds: 300, direction: -1, walkers: [{ person: "woman", step: 0, carries: "basket" }] },
  { at: 0.82, seconds: 300, direction: -1, walkers: [{ person: "man", step: 0.2 }] },
];

// How far each drawing reaches left, up and right of the feet, with a stride's width for walkers.
const REACH: Record<Person | "basket" | "sunshade", [left: number, up: number, right: number]> = {
  man: [8, 58, 8],
  woman: [8, 56, 8],
  child: [5, 38, 5],
  rider: [22, 55, 23],
  basket: [8, 68, 10],
  sunshade: [11, 73, 25],
};

// The clickable area around a whole group, with a little room to spare.
export const groupBox = (walkers: Walker[], margin = 6): Box => {
  const edges = walkers.flatMap(({ person, carries, behind = 0 }) =>
    [person, carries]
      .filter((part) => part !== undefined)
      .map((part) => {
        const [left, up, right] = REACH[part];
        return { left: -left - behind, right: right - behind, up };
      }),
  );
  const left = Math.min(...edges.map((e) => e.left)) - margin;
  const right = Math.max(...edges.map((e) => e.right)) + margin;
  const up = Math.max(...edges.map((e) => e.up)) + margin;
  return { x: left, y: -up, width: right - left, height: up + 2 };
};
