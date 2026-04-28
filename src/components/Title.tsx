import { useGame } from "../game/hooks";

export function Title() {
  const { setScreen } = useGame();
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-pink-100 via-yellow-50 to-blue-100">
      <img
        src="/art/title-logo.png"
        alt=""
        className="max-w-md w-full drop-shadow-xl"
      />
      <h1
        className="text-6xl font-extrabold text-pink-600 drop-shadow-lg mt-2 text-center"
        style={{ WebkitTextStroke: "2px white" }}
      >
        Puppy Pals
      </h1>
      <p className="text-slate-700 text-lg mt-2 text-center max-w-md">
        Take care of your puppy. Brush, bathe, feed, and play!
      </p>
      <button
        onClick={() => setScreen("play")}
        className="mt-6 bg-pink-500 hover:bg-pink-600 active:scale-95 transition text-white font-bold text-2xl rounded-full px-10 py-4 shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-pink-300 focus-visible:ring-offset-2"
      >
        ▶ Start Playing
      </button>
    </div>
  );
}
