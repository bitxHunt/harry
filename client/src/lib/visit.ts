// A visit lasts as long as its browser tab. The loading card greets a visit that starts at the top
// of the home page, and each greeted visit gets the next fact.
const VISITING = "visiting";
const NEXT_FACT = "next-fact";

type Store = Pick<Storage, "getItem" | "setItem">;

interface Opening {
  path: string;
  hash: string;
  session: () => Store;
  local: () => Store;
}

// Browsers may refuse storage altogether; every visit is then a first one.
const read = (store: () => Store, key: string) => {
  try {
    return store().getItem(key);
  } catch {
    return null;
  }
};
const write = (store: () => Store, key: string, value: string) => {
  try {
    store().setItem(key, value);
  } catch {
    // nothing to remember it with
  }
};

// Which fact greets the page that was just opened, or null when it opens without the card.
export const greetingFor = ({ path, hash, session, local }: Opening) => {
  const alreadyHere = read(session, VISITING) !== null;
  write(session, VISITING, "yes");
  if (alreadyHere || path !== "/" || (hash !== "" && hash !== "#top")) return null;

  const stored = Number(read(local, NEXT_FACT) ?? 0);
  const fact = Number.isSafeInteger(stored) && stored >= 0 ? stored : 0;
  write(local, NEXT_FACT, String(fact + 1));
  return fact;
};

let waiting: number | null = null;

/** Call once, with the address the page opened at. */
export const beginVisit = ({ pathname, hash }: { pathname: string; hash: string }) => {
  waiting = greetingFor({
    path: pathname,
    hash,
    session: () => sessionStorage,
    local: () => localStorage,
  });
};

/** The number of the fact still to be shown. It counts up forever; wrap it to the list. */
export const waitingFact = () => waiting;

export const putCardAway = () => {
  waiting = null;
};
