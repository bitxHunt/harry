import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { greetingFor } from "../src/lib/visit.ts";

const makeStore = (entries: Record<string, string> = {}) => {
  const values = new Map(Object.entries(entries));
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
  return () => store;
};
const refused = () => {
  throw new Error("storage is blocked");
};
const home = { path: "/", hash: "" };

describe("greetingFor", () => {
  it("shows the first fact first, and the next one on each later visit", () => {
    const local = makeStore();
    const facts = [1, 2, 3].map(() => greetingFor({ ...home, session: makeStore(), local }));
    assert.deepEqual(facts, [0, 1, 2]);
  });

  it("greets once per visit, and a reload does not use up a fact", () => {
    const session = makeStore();
    const local = makeStore();
    assert.equal(greetingFor({ ...home, session, local }), 0);
    assert.equal(greetingFor({ ...home, session, local }), null);
    assert.equal(greetingFor({ ...home, session: makeStore(), local }), 1);
  });

  it("stays away when the visit started at an article", () => {
    const session = makeStore();
    const local = makeStore();
    assert.equal(greetingFor({ path: "/articles/brisk-walk", hash: "", session, local }), null);
    assert.equal(greetingFor({ ...home, session, local }), null);
  });

  it("does not stand in front of a link to a section", () => {
    assert.equal(greetingFor({ path: "/", hash: "#contact", session: makeStore(), local: makeStore() }), null);
    assert.equal(greetingFor({ path: "/", hash: "#top", session: makeStore(), local: makeStore() }), 0);
  });

  it("still works when storage is blocked or holds nonsense", () => {
    assert.equal(greetingFor({ ...home, session: refused, local: refused }), 0);
    assert.equal(greetingFor({ ...home, session: makeStore(), local: makeStore({ "next-fact": "soon" }) }), 0);
  });
});
