import { GameProvider } from "./game/state";
import { useGame } from "./game/hooks";
import { Stage } from "./components/Stage";
import { StatBars } from "./components/StatBar";
import { Toolbar } from "./components/Toolbar";
import { Title } from "./components/Title";

function GameRoot() {
  const { state } = useGame();
  return (
    <div className="relative w-full h-full max-w-[1100px] mx-auto bg-white shadow-2xl flex flex-col overflow-hidden">
      <header className="bg-gradient-to-b from-white to-pink-50 border-b border-pink-100 z-10">
        <StatBars stats={state.stats} />
      </header>
      <main className="flex-1 relative">
        <Stage />
        {state.screen === "title" && <Title />}
      </main>
      <footer className="z-10">
        <Toolbar />
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameRoot />
    </GameProvider>
  );
}
