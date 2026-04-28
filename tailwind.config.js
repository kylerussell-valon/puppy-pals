/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        kid: ['"Comic Neue"', '"Comic Sans MS"', "system-ui", "sans-serif"],
      },
      colors: {
        bubblegum: "#ffb3d1",
        sky: "#a8e0ff",
        sunshine: "#ffe082",
        leaf: "#9be092",
        cocoa: "#7c5a3c",
      },
      keyframes: {
        bob: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(2deg)" },
        },
        pop: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.1)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        sparkle: {
          "0%, 100%": { opacity: "0", transform: "scale(0.6)" },
          "50%": { opacity: "1", transform: "scale(1.1)" },
        },
        sit: {
          "0%": { transform: "translateY(0) scaleY(1)" },
          "30%": { transform: "translateY(18px) scaleY(0.78) scaleX(1.08)" },
          "55%": { transform: "translateY(14px) scaleY(0.86) scaleX(1.03)" },
          "100%": { transform: "translateY(14px) scaleY(0.88) scaleX(1.02)" },
        },
        roll: {
          "0%": { transform: "rotate(0) translateY(0)" },
          "20%": { transform: "rotate(80deg) translateY(-12px)" },
          "50%": { transform: "rotate(180deg) translateY(0)" },
          "80%": { transform: "rotate(280deg) translateY(-8px)" },
          "100%": { transform: "rotate(360deg) translateY(0)" },
        },
        speak: {
          "0%, 100%": { transform: "translateY(0) scale(1)" },
          "15%": { transform: "translateY(-22px) scale(1.06)" },
          "30%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-18px) scale(1.05)" },
          "65%": { transform: "translateY(0) scale(1)" },
        },
        pant: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.04)" },
        },
      },
      animation: {
        bob: "bob 2.4s ease-in-out infinite",
        wiggle: "wiggle 1.5s ease-in-out infinite",
        pop: "pop 280ms cubic-bezier(.2,1.4,.5,1) both",
        sparkle: "sparkle 900ms ease-in-out infinite",
        sit: "sit 600ms ease-out forwards",
        roll: "roll 1100ms ease-in-out",
        speak: "speak 1.1s ease-in-out",
      },
    },
  },
  plugins: [],
};
