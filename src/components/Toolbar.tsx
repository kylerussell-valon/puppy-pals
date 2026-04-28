import { useEffect, useRef, useState } from "react";
import { useGame } from "../game/hooks";
import type { AccessoryId, BedId, ToolId } from "../game/types";
import { startClapDetector } from "../audio/clapDetector";
import { Sprite } from "./Sprite";

interface ToolDef {
  id: ToolId;
  label: string;
  src: string;
}

const TOOLS: ToolDef[] = [
  { id: "brush", label: "Brush", src: "/art/tool-brush.png" },
  { id: "soap", label: "Bath", src: "/art/tool-soap.png" },
  { id: "towel", label: "Dry", src: "/art/tool-towel.png" },
  { id: "milk", label: "Milk", src: "/art/food-milk.png" },
  { id: "kibble", label: "Kibble", src: "/art/food-kibble.png" },
  { id: "kong", label: "Kong", src: "/art/food-kong.png" },
  { id: "treat", label: "Treat", src: "/art/food-treat.png" },
];

const HAIR: { id: AccessoryId; label: string; src: string | null }[] = [
  { id: null, label: "None", src: null },
  { id: "bow", label: "Bow", src: "/art/hair-bow.png" },
  { id: "crown", label: "Crown", src: "/art/hair-crown.png" },
  { id: "bandana", label: "Bandana", src: "/art/hair-bandana.png" },
];

const BEDS: { id: BedId; label: string; src: string }[] = [
  { id: "cloud", label: "Cloud", src: "/art/bed-cloud.png" },
  { id: "donut", label: "Donut", src: "/art/bed-donut.png" },
  { id: "plaid", label: "Plaid", src: "/art/bed-plaid.png" },
];

function Tabs() {
  const { state, setScreen, selectTool } = useGame();
  const tabs: { id: typeof state.screen; label: string; emoji: string }[] = [
    { id: "play", label: "Care", emoji: "🧴" },
    { id: "tricks", label: "Tricks", emoji: "🎵" },
    { id: "closet", label: "Style", emoji: "👑" },
  ];
  return (
    <div
      className="flex justify-center gap-1 px-2 pt-1.5 pb-0.5"
      role="tablist"
      aria-label="Game screens"
    >
      {tabs.map((t) => {
        const active = state.screen === t.id;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (state.screen !== t.id) {
                selectTool(null);
                setScreen(t.id);
              }
            }}
            className={`px-3 py-1.5 rounded-t-2xl text-sm font-bold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-1 ${
              active
                ? "bg-white text-pink-600 shadow"
                : "bg-pink-200/60 text-pink-900/70 hover:bg-pink-200"
            }`}
          >
            <span className="mr-1" aria-hidden>
              {t.emoji}
            </span>
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

function ToolsPanel() {
  const { state, selectTool } = useGame();
  return (
    <div className="tool-tray w-full overflow-x-auto">
      <div className="flex items-stretch gap-2 px-3 py-2 min-w-max justify-center">
        {TOOLS.map((t) => {
          const selected = state.selectedTool === t.id;
          return (
            <button
              key={t.id}
              aria-label={selected ? `Deselect ${t.label}` : `Select ${t.label}`}
              aria-pressed={selected}
              onClick={() => selectTool(selected ? null : t.id)}
              className={`flex flex-col items-center justify-end px-2 pt-2 pb-1 rounded-2xl border-2 transition-transform duration-150 active:scale-95 bg-white outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-1 ${
                selected
                  ? "border-pink-500 ring-4 ring-pink-200 -translate-y-1"
                  : "border-white/80 shadow"
              }`}
              style={{ width: 78 }}
            >
              <Sprite
                src={t.src}
                alt={t.label}
                className="w-12 h-12 object-contain pointer-events-none"
                draggable={false}
              />
              <span className="text-[11px] font-bold text-slate-600 mt-1">
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TricksPanel() {
  const { trick } = useGame();
  const [listening, setListening] = useState(false);
  const [micErr, setMicErr] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
      stopRef.current = null;
    };
  }, []);

  async function startListening() {
    setMicErr(null);
    try {
      const stop = await startClapDetector(() => trick("roll"));
      stopRef.current = stop;
      setListening(true);
    } catch (err) {
      setMicErr(
        err instanceof Error ? err.message : "Couldn't get microphone access."
      );
    }
  }
  function stopListening() {
    stopRef.current?.();
    stopRef.current = null;
    setListening(false);
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto justify-center">
      <TrickCard emoji="🐶" title="Sit" onClick={() => trick("sit")} />
      <TrickCard emoji="🌀" title="Roll" onClick={() => trick("roll")} />
      <TrickCard emoji="🔊" title="Speak" onClick={() => trick("speak")} />
      <div className="w-px h-14 bg-pink-200 mx-1" />
      {listening ? (
        <button
          aria-label="Stop listening for claps"
          onClick={stopListening}
          className="flex flex-col items-center justify-center px-3 py-2 rounded-2xl border-2 border-red-400 bg-red-50 text-red-700 font-bold shadow active:scale-95 animate-pulse outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-1"
          style={{ width: 92 }}
        >
          <span className="text-2xl">👏</span>
          <span className="text-[11px] mt-0.5">Listening…</span>
          <span className="text-[10px] opacity-70">tap to stop</span>
        </button>
      ) : (
        <button
          aria-label="Start listening for claps"
          onClick={startListening}
          className="flex flex-col items-center justify-center px-3 py-2 rounded-2xl border-2 border-purple-400 bg-purple-50 text-purple-700 font-bold shadow active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-1"
          style={{ width: 92 }}
        >
          <span className="text-2xl">👏</span>
          <span className="text-[11px] mt-0.5">Clap Mode</span>
          <span className="text-[10px] opacity-70">turn on mic</span>
        </button>
      )}
      {micErr && (
        <div className="text-red-600 text-xs max-w-[160px]">{micErr}</div>
      )}
    </div>
  );
}

function TrickCard({
  emoji,
  title,
  onClick,
}: {
  emoji: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={`${title} trick`}
      onClick={onClick}
      className="flex flex-col items-center justify-center px-3 py-2 rounded-2xl border-2 border-pink-300 bg-white shadow active:scale-95 transition-transform outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-1"
      style={{ width: 78 }}
    >
      <span className="text-2xl">{emoji}</span>
      <span className="text-[11px] font-bold text-slate-700 mt-0.5">{title}</span>
    </button>
  );
}

function StylePanel() {
  const { state, setAccessory, setBed } = useGame();
  return (
    <div className="flex items-stretch gap-3 px-3 py-2 overflow-x-auto">
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[11px] font-bold text-purple-700 w-12 text-right">
          Hair
        </span>
        {HAIR.map((h) => {
          const selected = state.accessory === h.id;
          return (
            <button
              key={String(h.id)}
              aria-label={`${h.label} hair accessory`}
              aria-pressed={selected}
              onClick={() => setAccessory(h.id)}
              className={`flex flex-col items-center justify-center w-[68px] h-[68px] rounded-2xl border-2 bg-white shadow active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-1 ${
                selected
                  ? "border-pink-500 ring-2 ring-pink-200"
                  : "border-white/80"
              }`}
            >
              {h.src ? (
                <Sprite
                  src={h.src}
                  className="w-10 h-10 object-contain"
                  alt=""
                />
              ) : (
                <span className="text-2xl">✂️</span>
              )}
              <span className="text-[10px] font-bold text-slate-600">
                {h.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="w-px bg-pink-200 self-stretch shrink-0" />
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[11px] font-bold text-purple-700 w-12 text-right">
          Bed
        </span>
        {BEDS.map((b) => {
          const selected = state.bed === b.id;
          return (
            <button
              key={b.id}
              aria-label={`${b.label} bed`}
              aria-pressed={selected}
              onClick={() => setBed(b.id)}
              className={`flex flex-col items-center justify-center w-[78px] h-[68px] rounded-2xl border-2 bg-white shadow active:scale-95 outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-1 ${
                selected
                  ? "border-pink-500 ring-2 ring-pink-200"
                  : "border-white/80"
              }`}
            >
              <Sprite
                src={b.src}
                className="w-12 h-10 object-contain"
                alt=""
              />
              <span className="text-[10px] font-bold text-slate-600">
                {b.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Toolbar() {
  const { state } = useGame();
  return (
    <div className="bg-gradient-to-t from-pink-100 to-pink-50 border-t-2 border-pink-200">
      <Tabs />
      <div className="bg-white">
        {state.screen === "tricks" ? (
          <TricksPanel />
        ) : state.screen === "closet" ? (
          <StylePanel />
        ) : (
          <ToolsPanel />
        )}
      </div>
    </div>
  );
}
