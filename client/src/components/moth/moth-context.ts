import { createContext, useContext } from "react";
import type { MothGuide } from "./moth-guide";

export const MothContext = createContext<MothGuide | null>(null);

export const useMoth = () => {
  const guide = useContext(MothContext);
  if (!guide) throw new Error("useMoth needs a <Moth> around it");
  return guide;
};
