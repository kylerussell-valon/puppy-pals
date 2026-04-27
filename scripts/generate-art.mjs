#!/usr/bin/env node
// Generate every visual asset the game needs from Gemini's Nano Banana Pro
// (gemini-3-pro-image-preview), with a single shared style prompt so the whole
// set hangs together as one cohesive picture book.
//
// Usage: node scripts/generate-art.mjs [--force] [--only=name1,name2]
// Reads the API key from .env.local (GEMINI_API_KEY=...) or process.env.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "art");

// ----- env -----
async function loadEnv() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    const raw = await fs.readFile(path.join(ROOT, ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.+)\s*$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, "");
    }
  } catch {}
  throw new Error("GEMINI_API_KEY not found in env or .env.local");
}

// ----- shared style -----
// Every prompt gets this prepended so all assets feel like the same picture book.
const STYLE = `Children's storybook illustration. Bold black ink outline like a marker drawing, filled in with soft watercolor washes in a warm friendly palette: buttery yellow, sky blue, leafy green, blush pink, cream. Slightly imperfect hand-drawn lines with visible marker texture. Cute, rounded, simple shapes. Big eyes, gentle smiles. No text, no logos, no letters anywhere in the image. Subject is centered, fully visible, with generous padding. Plain white background, suitable for use as a game sprite.`;

// ----- assets -----
// Each entry: { name, prompt, aspect? }
const ASSETS = [
  {
    name: "background",
    aspect: "16:9",
    prompt: `A cozy bright sunlit playroom for a puppy. A wooden floor with a soft rug, a window on the upper-right with a yellow flag and a flowerpot on the sill (matching the reference drawing's window with flag and plant). The room is empty in the center, ready for a puppy to stand in. No furniture in the middle. Soft pastel walls. Wide horizontal scene. White vignette edges. No text.`,
  },

  // -- the dog --
  {
    name: "puppy-base",
    prompt: `An adorable cartoon puppy facing forward, sitting upright with both front paws visible, drawn in the spirit of a child's green-marker drawing of a fluffy puppy with floppy ears, big oval black eyes, an upside-down-heart nose, a tiny smiling mouth and a little pink tongue. Cream-and-tan colored fur with soft watercolor shading. Big floppy ears that frame the face. Whole body visible from head to paws. Centered, plain white background.`,
  },

  // -- mood overlays for the puppy stage --
  {
    name: "puppy-dirty-overlay",
    prompt: `A cluster of cartoon mud spots and brown smudges, three irregular splotches with little flecks around them, in the storybook style. Loose splatters arranged so they could be sprinkled across a puppy's fur. Plain white background. No puppy, just the splotches and dust puffs.`,
  },
  {
    name: "puppy-wet-overlay",
    prompt: `A handful of cute cartoon water droplets and a few tiny splash marks, in the storybook style. Light blue droplets with white highlights, scattered. Plain white background. No animal — just droplets and splashes.`,
  },
  {
    name: "puppy-tangled-overlay",
    prompt: `A few cartoon tangle knots and frizzy hair tufts drawn as little messy curls and twisted hair clumps, in the same hand-drawn storybook style. Plain white background, no animal — just the knots and frizz tufts arranged loosely.`,
  },

  // -- tools --
  {
    name: "tool-brush",
    prompt: `A pink hairbrush for grooming a pet, oval pad with soft white bristles and a wooden handle, drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "tool-soap",
    prompt: `A teal soap pump bottle for puppy bubble bath with a white pump on top, drawn in the storybook style. A few cute soap bubbles floating around it. Centered, plain white background.`,
  },
  {
    name: "tool-towel",
    prompt: `A folded fluffy yellow bath towel with subtle stripes, drawn in the storybook style. Centered, plain white background.`,
  },

  // -- foods --
  {
    name: "food-milk",
    prompt: `A baby bottle filled with creamy white milk, with a soft pink rubber nipple on top and measurement marks on the side, drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "food-kibble",
    prompt: `A red ceramic dog bowl heaped with little brown round-and-bone-shaped kibble pieces, drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "food-kong",
    prompt: `A bright red rubber Kong dog toy (the classic snowman-shape with three tiers and an opening on top) stuffed with creamy peanut butter dripping a tiny bit out the top hole. Drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "food-treat",
    prompt: `A single delicious slice of cartoon pepperoni pizza with melty cheese and a few pepperoni rounds, glowing slightly because it's a "special treat". Drawn in the storybook style. Centered, plain white background.`,
  },

  // -- dog beds (selectable) --
  {
    name: "bed-cloud",
    prompt: `A round fluffy white cloud-shaped pet bed with a soft blue inner cushion, drawn in the storybook style. Side-on view so a puppy could be placed on top. Centered, plain white background.`,
  },
  {
    name: "bed-donut",
    prompt: `A pink donut-shaped pet bed (round with a sunken middle), with sprinkles printed on the rim, drawn in the storybook style. Side-on view. Centered, plain white background.`,
  },
  {
    name: "bed-plaid",
    prompt: `A rectangular plaid pet bed in red-and-cream tartan with a fluffy cream cushion in the middle and rolled bolster sides, drawn in the storybook style. Side-on view. Centered, plain white background.`,
  },

  // -- hairstyles (overlays the player can put on the puppy's head) --
  {
    name: "hair-bow",
    prompt: `A big cute red ribbon bow tied in a perfect knot, with two loops and two short tails, drawn in the storybook style. Sized like an accessory that would clip onto a puppy's ear. Centered, plain white background.`,
  },
  {
    name: "hair-crown",
    prompt: `A small golden cartoon princess crown with three rounded points and a tiny pink gem in the center, drawn in the storybook style. Sized to perch on a puppy's head. Centered, plain white background.`,
  },
  {
    name: "hair-bandana",
    prompt: `A flat triangular piece of fabric — a blue bandana with white polka dots — folded into a downward-pointing triangle and gathered into a small knot at the top. This is an inanimate object. The fabric is just cloth — completely featureless. STRICT RULES: NO eyes anywhere on the bandana. NO mouth. NO face. NO smile. NO blush. The bandana is NOT a character — it does not look at the viewer. Render only the cloth, polka dots, knot, and folds. Drawn in the storybook style with bold black ink outline and soft watercolor washes. Centered, plain white background. (Override the usual 'gentle smiles' style note for this asset — it is just an inanimate piece of fabric.)`,
  },

  // -- ui flourishes --
  {
    name: "ui-heart",
    prompt: `A single bright pink cartoon heart with a little white shine, drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "ui-sparkle",
    prompt: `A small four-point sparkle star in pale yellow with a white center glow, drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "ui-bubble",
    prompt: `A single round cartoon soap bubble with a white iridescent highlight on the upper-left, drawn in the storybook style. Centered, plain white background.`,
  },
  {
    name: "ui-musicnote",
    prompt: `A single playful cartoon eighth note in deep purple with a tiny white shine, drawn in the storybook style. Centered, plain white background.`,
  },

  // -- title art --
  {
    name: "title-logo",
    aspect: "16:9",
    prompt: `A cute hand-drawn picture of a fluffy cream puppy peeking out from behind a giant pink heart, with sparkles and a couple of soap bubbles floating around. Drawn in the storybook style. Centered, plain white background. No text, no letters.`,
  },
];

// ----- API call -----
const MODEL = process.env.GEMINI_MODEL || "gemini-3-pro-image-preview";
const ENDPOINT = (key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;

async function generateImage(asset, apiKey) {
  const fullPrompt = `${STYLE}\n\nSUBJECT: ${asset.prompt}`;
  const body = {
    contents: [{ parts: [{ text: fullPrompt }] }],
    generationConfig: {
      responseModalities: ["IMAGE"],
      ...(asset.aspect ? { imageConfig: { aspectRatio: asset.aspect } } : {}),
    },
  };

  const res = await fetch(ENDPOINT(apiKey), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 400)}`);
  }
  const data = await res.json();

  const parts = data?.candidates?.[0]?.content?.parts || [];
  for (const p of parts) {
    const inline = p.inlineData || p.inline_data;
    if (inline?.data) {
      return Buffer.from(inline.data, "base64");
    }
  }
  throw new Error(
    `No image data in response: ${JSON.stringify(data).slice(0, 400)}`
  );
}

// ----- runner with bounded concurrency -----
async function runPool(items, worker, concurrency = 3) {
  const queue = [...items];
  const results = [];
  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const item = queue.shift();
      try {
        const result = await worker(item);
        results.push({ ok: true, item, result });
      } catch (err) {
        results.push({ ok: false, item, error: err });
      }
    }
  });
  await Promise.all(workers);
  return results;
}

// ----- main -----
async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const only = onlyArg ? new Set(onlyArg.slice(7).split(",")) : null;

  const apiKey = await loadEnv();
  await fs.mkdir(OUT_DIR, { recursive: true });

  const todo = [];
  for (const asset of ASSETS) {
    if (only && !only.has(asset.name)) continue;
    const outPath = path.join(OUT_DIR, `${asset.name}.png`);
    if (!force) {
      try {
        const stat = await fs.stat(outPath);
        if (stat.size > 1000) {
          console.log(`✓ skip ${asset.name} (already exists)`);
          continue;
        }
      } catch {}
    }
    todo.push({ ...asset, outPath });
  }

  if (!todo.length) {
    console.log("\nAll assets already present. Use --force to regenerate.");
    return;
  }

  console.log(`\nGenerating ${todo.length} asset(s) with model ${MODEL}…\n`);
  const results = await runPool(
    todo,
    async (asset) => {
      const start = Date.now();
      console.log(`  → ${asset.name}`);
      const buf = await generateImage(asset, apiKey);
      await fs.writeFile(asset.outPath, buf);
      const ms = Date.now() - start;
      console.log(`  ✓ ${asset.name} (${(buf.length / 1024).toFixed(0)}kb, ${ms}ms)`);
      return asset.outPath;
    },
    3
  );

  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    console.log("\n--- failures ---");
    for (const f of failed) {
      console.log(`✗ ${f.item.name}: ${f.error.message}`);
    }
    process.exitCode = 1;
  } else {
    console.log(`\nDone. ${results.length} assets in ${OUT_DIR}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
