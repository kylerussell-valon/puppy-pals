import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import * as sfx from "../audio/sfx";
import type {
  AccessoryId,
  BedId,
  FloatingFx,
  GameState,
  PetMood,
  Stats,
  ToolId,
} from "./types";

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

const initialState: GameState = {
  stats: { hunger: 90, clean: 95, dry: 100, brushed: 90, happy: 95 },
  selectedTool: null,
  mood: "idle",
  accessory: null,
  bed: "cloud",
  fx: [],
  screen: "title",
  bathBubbles: false,
};

type Action =
  | { type: "selectTool"; tool: ToolId | null }
  | { type: "applyAt"; x: number; y: number }
  | { type: "tick" }
  | { type: "addFx"; fx: FloatingFx }
  | { type: "removeFx"; id: number }
  | { type: "setMood"; mood: PetMood }
  | { type: "setAccessory"; accessory: AccessoryId }
  | { type: "setBed"; bed: BedId }
  | { type: "setScreen"; screen: GameState["screen"] }
  | { type: "trick"; kind: "sit" | "roll" | "speak" }
  | { type: "setBathBubbles"; on: boolean };

let fxId = 1;
const nextFxId = () => fxId++;

function bump(stats: Stats, patch: Partial<Stats>): Stats {
  return {
    hunger: clamp(stats.hunger + (patch.hunger ?? 0)),
    clean: clamp(stats.clean + (patch.clean ?? 0)),
    dry: clamp(stats.dry + (patch.dry ?? 0)),
    brushed: clamp(stats.brushed + (patch.brushed ?? 0)),
    happy: clamp(stats.happy + (patch.happy ?? 0)),
  };
}

// What each tool does to the stats and which mood/fx it triggers when used on the pet.
const TOOL_EFFECTS: Record<
  ToolId,
  {
    stats: Partial<Stats>;
    mood?: PetMood;
    fx: FloatingFx["kind"];
    bubbles?: boolean;
  }
> = {
  brush: { stats: { brushed: 30, happy: 4 }, fx: "sparkle" },
  soap: {
    stats: { clean: 30, dry: -20, happy: 6 },
    mood: "bathing",
    fx: "bubble",
    bubbles: true,
  },
  towel: { stats: { dry: 35, happy: 3 }, fx: "sparkle" },
  milk: {
    stats: { hunger: 25, happy: 10 },
    mood: "eating",
    fx: "heart",
  },
  kibble: { stats: { hunger: 30, happy: 4 }, mood: "eating", fx: "sparkle" },
  kong: { stats: { hunger: 18, happy: 18 }, mood: "eating", fx: "heart" },
  treat: { stats: { hunger: 8, happy: 22 }, mood: "eating", fx: "heart" },
};

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "selectTool":
      return { ...state, selectedTool: action.tool };

    case "applyAt": {
      const tool = state.selectedTool;
      if (!tool) return state;
      const effect = TOOL_EFFECTS[tool];
      const fx: FloatingFx = {
        id: nextFxId(),
        kind: effect.fx,
        x: action.x,
        y: action.y,
      };
      return {
        ...state,
        stats: bump(state.stats, effect.stats),
        mood: effect.mood ?? state.mood,
        fx: [...state.fx, fx],
        // Keep the tool selected so the user can brush/feed multiple times in a
        // row; they drop it explicitly with the "put back" pill or by tapping
        // the same tool button again.
        bathBubbles: effect.bubbles ? true : state.bathBubbles,
      };
    }

    case "tick": {
      const next = bump(state.stats, {
        hunger: -1,
        clean: -0.7,
        dry: state.bathBubbles ? -2 : 0.6, // dries off slowly if not in bath
        brushed: -0.6,
        happy: -0.4,
      });
      // Cap dry at 100, but it should never go above naturally
      return { ...state, stats: next };
    }

    case "addFx":
      return { ...state, fx: [...state.fx, action.fx] };

    case "removeFx":
      return { ...state, fx: state.fx.filter((f) => f.id !== action.id) };

    case "setMood":
      return { ...state, mood: action.mood };

    case "setAccessory":
      return { ...state, accessory: action.accessory };

    case "setBed":
      return { ...state, bed: action.bed };

    case "setScreen":
      return { ...state, screen: action.screen };

    case "trick": {
      const happyBoost =
        action.kind === "sit" ? 8 : action.kind === "roll" ? 18 : 12;
      const fx: FloatingFx = {
        id: nextFxId(),
        kind: "musicnote",
        x: 50,
        y: 30,
      };
      const mood: PetMood =
        action.kind === "sit"
          ? "sitting"
          : action.kind === "roll"
            ? "rolling"
            : "speaking";
      return {
        ...state,
        stats: bump(state.stats, { happy: happyBoost }),
        mood,
        fx: [...state.fx, fx],
      };
    }

    case "setBathBubbles":
      return { ...state, bathBubbles: action.on };
  }
}

interface Ctx {
  state: GameState;
  selectTool: (t: ToolId | null) => void;
  applyAt: (x: number, y: number) => void;
  spawnFx: (kind: FloatingFx["kind"], x: number, y: number) => void;
  setAccessory: (a: AccessoryId) => void;
  setBed: (b: BedId) => void;
  setScreen: (s: GameState["screen"]) => void;
  trick: (kind: "sit" | "roll" | "speak") => void;
  endBath: () => void;
}

const GameCtx = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Slow degradation tick
  useEffect(() => {
    const id = setInterval(() => dispatch({ type: "tick" }), 2500);
    return () => clearInterval(id);
  }, []);

  // Auto-cleanup floating effects
  useEffect(() => {
    if (!state.fx.length) return;
    const oldest = state.fx[0];
    const t = setTimeout(
      () => dispatch({ type: "removeFx", id: oldest.id }),
      1500
    );
    return () => clearTimeout(t);
  }, [state.fx]);

  // Mood auto-reset for short animations
  useEffect(() => {
    if (state.mood === "idle") return;
    const ms =
      state.mood === "rolling"
        ? 1100
        : state.mood === "sitting"
          ? 1800
          : state.mood === "speaking"
            ? 1100
            : state.mood === "eating"
              ? 1300
              : 0;
    if (!ms) return;
    const t = setTimeout(() => dispatch({ type: "setMood", mood: "idle" }), ms);
    return () => clearTimeout(t);
  }, [state.mood]);

  const selectTool = useCallback(
    (t: ToolId | null) => dispatch({ type: "selectTool", tool: t }),
    []
  );
  const applyAt = useCallback((x: number, y: number) => {
    const tool = stateRef.current.selectedTool;
    if (tool) {
      switch (tool) {
        case "brush":
          sfx.brushSwoosh();
          break;
        case "soap":
          sfx.bubble();
          break;
        case "towel":
          sfx.brushSwoosh();
          break;
        case "milk":
          sfx.slurp();
          break;
        case "kibble":
          sfx.crunch();
          break;
        case "kong":
          sfx.crunch();
          break;
        case "treat":
          sfx.slurp();
          sfx.sparkle();
          break;
      }
    }
    dispatch({ type: "applyAt", x, y });
  }, []);
  const spawnFx = useCallback(
    (kind: FloatingFx["kind"], x: number, y: number) => {
      if (kind === "heart") sfx.pat();
      dispatch({
        type: "addFx",
        fx: { id: nextFxId(), kind, x, y },
      });
    },
    []
  );
  const setAccessory = useCallback(
    (a: AccessoryId) => dispatch({ type: "setAccessory", accessory: a }),
    []
  );
  const setBed = useCallback(
    (b: BedId) => dispatch({ type: "setBed", bed: b }),
    []
  );
  const setScreen = useCallback(
    (s: GameState["screen"]) => dispatch({ type: "setScreen", screen: s }),
    []
  );
  const trick = useCallback((kind: "sit" | "roll" | "speak") => {
    if (kind === "sit") sfx.sitThud();
    else if (kind === "roll") {
      sfx.whoosh();
      setTimeout(() => sfx.ding(), 900);
    } else sfx.bark();
    dispatch({ type: "trick", kind });
  }, []);
  const endBath = useCallback(
    () => dispatch({ type: "setBathBubbles", on: false }),
    []
  );

  const ctx = useMemo<Ctx>(
    () => ({
      state,
      selectTool,
      applyAt,
      spawnFx,
      setAccessory,
      setBed,
      setScreen,
      trick,
      endBath,
    }),
    [state, selectTool, applyAt, spawnFx, setAccessory, setBed, setScreen, trick, endBath]
  );

  return <GameCtx.Provider value={ctx}>{children}</GameCtx.Provider>;
}

export function useGame() {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}
