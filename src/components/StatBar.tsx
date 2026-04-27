import { STAT_COLORS, STAT_EMOJI, STAT_LABELS, type Stats } from "../game/types";

const ORDER: (keyof Stats)[] = ["hunger", "happy", "clean", "dry", "brushed"];

export function StatBars({ stats }: { stats: Stats }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center px-3 py-2">
      {ORDER.map((k) => {
        const value = Math.round(stats[k]);
        const color = STAT_COLORS[k];
        const low = value < 35;
        return (
          <div
            key={k}
            className={`flex items-center gap-2 bg-white/85 backdrop-blur rounded-full pl-2 pr-3 py-1 shadow-md border-2 ${
              low ? "border-red-400 animate-wiggle" : "border-white/70"
            }`}
            style={{ minWidth: 130 }}
          >
            <span className="text-xl leading-none" aria-hidden>
              {STAT_EMOJI[k]}
            </span>
            <div className="flex flex-col flex-1">
              <span className="text-[11px] font-bold text-slate-600 leading-none">
                {STAT_LABELS[k]}
              </span>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden mt-0.5">
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${value}%`, background: color }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
