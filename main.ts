// The Seriously Upgraded Fried Rice Recipe — make.fun entry program.
//
// Writes one complete fried rice recipe to <output dir>/entry.txt.
// The kit gate: UTF-8 text of 1 to 1000 characters, not only white space.
// This program keeps the recipe to a single line with no trailing newline
// and validates it against that gate before and after writing, so a bad
// file can never be left behind silently.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The upgrade: plain day-old rice turned into a golden-crust fried rice.
// Lap cheong and browned garlic chips give savoury depth, the sauce is
// poured around the smoking rim so it caramelises instead of soaking in,
// and the rice is pressed flat and left untouched so a crisp golden crust
// forms — the wok-hei trick most home recipes skip.
const RECIPE =
  "GOLDEN CRUST FRIED RICE: 3 cups day-old jasmine rice. SAUCE: 2 tbsp soy, 1 tbsp oyster sauce, 1 tbsp Shaoxing wine, 1 tsp sesame oil, 1 tsp sugar, 1/2 tsp white pepper. PROTEIN: 2 lap cheong, diced, + 2 eggs. VEG: 1/2 cup peas + carrots, 3 scallions. AROMATICS: 4 garlic cloves sliced thin, 1 tbsp ginger. METHOD: smoke a dry wok 2 min on high; add 2 tbsp oil, fry garlic 30 sec till golden, lift out. Fry lap cheong 2 min till edges curl. Push aside, scramble eggs 45 sec into ribbons. Add ginger, scallion whites, veg, 1 min. Add rice, press flat, 90 sec untouched on high for a golden crust, then toss. Sauce round the rim, toss 2 min till grains glisten. Top: garlic chips, scallions, chili crisp. VARIATIONS: shrimp + pineapple for lap cheong; or vegetarian: smoked tofu, edamame, miso in the sauce. TIPS: (1) cold day-old rice only, fresh rice steams and clumps; (2) never crowd the wok: batches fry, a full wok steams; (3) sauce on the hot rim, never on the rice: it caramelizes, not soaks.";

const MAX_CHARS = 1000;

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

// The gate counts characters, so count Unicode code points, not UTF-16
// code units (an astral character is one character, not two).
function charCount(text: string): number {
  return [...text].length;
}

function validate(text: string): void {
  if (text.length === 0) fail("empty entry");
  if (text.trim().length === 0) fail("entry is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line (no line breaks)");
  }
  const count = charCount(text);
  if (count > MAX_CHARS) {
    fail(`entry is ${count} characters, over the ${MAX_CHARS} cap`);
  }
}

function outputDir(): string {
  // The sandbox mounts the output directory at /output and names it in
  // MAKEFUN_OUTPUT_DIR; MAKEFUN_OUTPUT is accepted as a local alias.
  return (
    process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_OUTPUT ?? "/output"
  );
}

function main(): void {
  validate(RECIPE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  // No trailing newline: the file is exactly the recipe, nothing else.
  writeFileSync(file, RECIPE, "utf8");
  // Read it back and re-check what actually landed on disk, so a partial
  // write or encoding surprise fails loudly instead of shipping a bad file.
  const written = readFileSync(file, "utf8");
  validate(written);
  if (written !== RECIPE) fail("written file does not match the recipe");
  console.log(
    `entry: wrote ${file} (${charCount(written)} characters, ${Buffer.byteLength(written, "utf8")} bytes)`,
  );
}

main();
