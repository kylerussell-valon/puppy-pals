import { useContext } from "react";
import type { Ctx } from "./state";
import { GameCtx } from "./state";

export function useGame(): Ctx {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}
