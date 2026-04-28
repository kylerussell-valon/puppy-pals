import { useEffect, useRef, useState } from "react";
import { useGame } from "../game/hooks";
import type { FloatingFx, ToolId } from "../game/types";
import { Sprite } from "./Sprite";

function toolSrc(tool: ToolId): string {
  const isFood =
    tool === "milk" || tool === "kibble" || tool === "kong" || tool === "treat";
  return `/art/${isFood ? "food" : "tool"}-${tool}.png`;
}

const BG = "/art/background.png";
const PUPPY = "/art/puppy-base.png";
const DIRTY = "/art/puppy-dirty-overlay.png";
const WET = "/art/puppy-wet-overlay.png";
const TANGLE = "/art/puppy-tangled-overlay.png";

const HEART = "/art/ui-heart.png";
const SPARKLE = "/art/ui-sparkle.png";
const BUBBLE = "/art/ui-bubble.png";
const NOTE = "/art/ui-musicnote.png";

const ACC: Record<string, string> = {
  bow: "/art/hair-bow.png",
  crown: "/art/hair-crown.png",
  bandana: "/art/hair-bandana.png",
};
const BED: Record<string, string> = {
  cloud: "/art/bed-cloud.png",
  donut: "/art/bed-donut.png",
  plaid: "/art/bed-plaid.png",
};

const FX_SRC: Record<FloatingFx["kind"], string> = {
  heart: HEART,
  sparkle: SPARKLE,
  bubble: BUBBLE,
  musicnote: NOTE,
};

export function Stage() {
  const { state, applyAt, selectTool, spawnFx, endBath } = useGame();
  const stageRef = useRef<HTMLDivElement>(null);
  // Cursor position in stage-local pixels. null when the cursor is outside.
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!state.bathBubbles) return;
    const t = setTimeout(() => endBath(), 5000);
    return () => clearTimeout(t);
  }, [state.bathBubbles, endBath]);

  const onPuppyTap: React.MouseEventHandler = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (state.selectedTool) {
      applyAt(x, y);
      return;
    }
    spawnFx("heart", x, y);
  };

  const onMouseMove: React.MouseEventHandler = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const onMouseLeave = () => setCursor(null);

  const tool = state.selectedTool;
  const holding = !!tool;

  const dirtyOpacity = Math.max(0, (50 - state.stats.clean) / 50) * 0.55;
  const wetOpacity = Math.max(0, (60 - state.stats.dry) / 60) * 0.7;
  const tangleOpacity = Math.max(0, (50 - state.stats.brushed) / 50) * 0.6;

  const moodAnim =
    state.mood === "rolling"
      ? "animate-roll"
      : state.mood === "sitting"
        ? "animate-sit"
        : state.mood === "speaking"
          ? "animate-speak"
          : state.mood === "eating"
            ? "animate-wiggle"
            : "animate-bob";

  return (
    <div
      ref={stageRef}
      className={`relative w-full h-full overflow-hidden ${
        holding ? "holding-tool" : ""
      }`}
      onClick={onPuppyTap}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        backgroundImage: `url(${BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        cursor: holding ? "none" : undefined,
      }}
    >
      {/* Bed sits behind the puppy, lower in the scene */}
      <Sprite
        className="sprite absolute"
        src={BED[state.bed]}
        alt=""
        style={{
          left: "50%",
          bottom: "4%",
          width: "50%",
          maxWidth: 540,
          transform: "translateX(-50%)",
          pointerEvents: "none",
        }}
      />

      {/* Puppy stack — animation lives on the wrapping div so the puppy and all
          overlays/accessories move as one (bob, sit, roll, speak together). */}
      <div
        className={`absolute pointer-events-none ${moodAnim}`}
        style={{
          left: "50%",
          bottom: "16%",
          width: "38%",
          maxWidth: 440,
          minWidth: 220,
          marginLeft: "-19%",
        }}
      >
        <div className="relative w-full">
          <Sprite
            className="sprite w-full pointer-events-none"
            src={PUPPY}
            alt="puppy"
            draggable={false}
            style={{ display: "block" }}
          />
          <Sprite
            className="sprite absolute pointer-events-none transition-opacity duration-700"
            src={DIRTY}
            alt=""
            style={{
              opacity: dirtyOpacity,
              width: "70%",
              left: "15%",
              top: "40%",
            }}
            draggable={false}
          />
          <Sprite
            className="sprite absolute pointer-events-none transition-opacity duration-700"
            src={WET}
            alt=""
            style={{
              opacity: wetOpacity,
              width: "85%",
              left: "8%",
              top: "10%",
            }}
            draggable={false}
          />
          <Sprite
            className="sprite absolute pointer-events-none transition-opacity duration-700"
            src={TANGLE}
            alt=""
            style={{
              opacity: tangleOpacity,
              width: "75%",
              left: "12%",
              top: "30%",
            }}
            draggable={false}
          />

          {state.accessory && (
            <Sprite
              key={state.accessory}
              className="sprite absolute pointer-events-none animate-pop"
              src={ACC[state.accessory]}
              // Bandana asset includes a knot + small back-loop area at the top
              // of the image we don't want visible on the puppy. clipTop erases
              // those pixels at canvas processing time, so we render only the
              // triangular front drape.
              clipTop={state.accessory === "bandana" ? 0.34 : 0}
              alt=""
              style={
                state.accessory === "bandana"
                  ? { width: "44%", top: "44%", left: "28%" }
                  : state.accessory === "crown"
                    ? { width: "28%", top: "-8%", left: "36%" }
                    : { width: "30%", top: "-10%", left: "30%" }
              }
              draggable={false}
            />
          )}
        </div>
      </div>

      {state.bathBubbles && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 14 }).map((_, i) => {
            const left = 15 + ((i * 73) % 70);
            const delay = (i * 0.13) % 1.4;
            const size = 30 + ((i * 17) % 50);
            return (
              <Sprite
                key={i}
                src={BUBBLE}
                className="absolute float-up"
                style={{
                  left: `${left}%`,
                  bottom: "10%",
                  width: size,
                  height: size,
                  animationDelay: `${delay}s`,
                  animationDuration: `${1.6 + (i % 3) * 0.4}s`,
                  animationIterationCount: "infinite",
                  animationFillMode: "both",
                }}
                alt=""
              />
            );
          })}
        </div>
      )}

      {state.fx.map((f) => (
        <Sprite
          key={f.id}
          src={FX_SRC[f.kind]}
          className="absolute float-up pointer-events-none"
          style={{
            left: `${f.x}%`,
            top: `${f.y}%`,
            width: 64,
            height: 64,
            transform: "translate(-50%, -50%)",
          }}
          alt=""
        />
      ))}

      {/* Held tool follows the cursor. Hidden until the cursor enters the stage,
          and disabled for pointer events so clicks pass through to the stage. */}
      {tool && cursor && (
        <Sprite
          src={toolSrc(tool)}
          alt=""
          className="absolute pointer-events-none animate-pop"
          style={{
            left: cursor.x,
            top: cursor.y,
            width: 96,
            height: 96,
            transform: "translate(-25%, -25%) rotate(-12deg)",
            filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.18))",
            zIndex: 20,
          }}
          draggable={false}
        />
      )}

      {/* Small close pill — top-left so it doesn't fight with the held tool */}
      {tool && (
        <button
          aria-label="Put tool back"
          onClick={(e) => {
            e.stopPropagation();
            selectTool(null);
          }}
          className="absolute top-3 left-3 bg-white/90 rounded-full px-3 py-1.5 shadow-lg flex items-center gap-1 border-2 border-pink-200 text-sm font-bold text-slate-700 active:scale-95 z-30 outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-1"
        >
          <span className="text-xs text-slate-500">put back</span>
          <span className="text-base leading-none">×</span>
        </button>
      )}
    </div>
  );
}
