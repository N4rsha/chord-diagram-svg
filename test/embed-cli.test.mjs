import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { renderChordProHtml, upgradeChordLinks } from "../src/index.js";

const CLI = fileURLToPath(new URL("../bin/chord-diagram-svg.js", import.meta.url));

test("renderChordProHtml renders SVG chord strip, canonical links, and escapes unsafe markup", () => {
  const html = renderChordProHtml("[Verse 1]\n[Am]Hello <script>alert(1)</script> [F]world & [C]friends", {
    instrument: "guitar",
    transpose: 2,
    linkVoicings: true,
  });
  assert.match(html, /class="chord-strip"/);
  assert.match(html, /href="https:\/\/chordroot\.com\/guitar\/chords\/b-minor\/"/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>/);

  const unlinked = renderChordProHtml("[C]Plain", { linkVoicings: false });
  assert.doesNotMatch(unlinked, /<a href=/);
});

test("upgradeChordLinks appends inline SVGs into matching anchors without removing text", () => {
  const first = {
    innerHTML: "F#m chord",
    dataset: { chord: "guitar:F#m" },
    getAttribute(name) {
      return name === "data-chord" ? "guitar:F#m" : null;
    },
  };
  const root = {
    querySelectorAll(sel) {
      return sel === "a[data-chord]" ? [first] : [];
    },
  };
  assert.equal(upgradeChordLinks(root), 1);
  assert.match(first.innerHTML, /^F#m chord<svg /);
  assert.equal(upgradeChordLinks(root), 0);
});

test("upgradeChordLinks renders mandolin, banjo, and bass presets", () => {
  const cases = [
    ["mandolin:G", "G major on mandolin"],
    ["banjo:C", "C major on banjo"],
    ["bass:Am", "A minor on bass"],
  ];
  for (const [spec, label] of cases) {
    const anchor = {
      innerHTML: spec,
      dataset: { chord: spec },
      getAttribute(name) {
        return name === "data-chord" ? spec : null;
      },
    };
    const root = {
      querySelectorAll(sel) {
        return sel === "a[data-chord]" ? [anchor] : [];
      },
    };
    assert.equal(upgradeChordLinks(root), 1);
    assert.match(anchor.innerHTML, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(anchor.innerHTML, new RegExp(`aria-label="${label}"`));
    assert.equal(anchor.dataset.chordUpgraded, "true");
  }
});

test("upgradeChordLinks defaults to globalThis.document and rejects null root", () => {
  const anchor = {
    innerHTML: "C chord",
    dataset: { chord: "guitar:C" },
    getAttribute(name) {
      return name === "data-chord" ? "guitar:C" : null;
    },
  };
  const hadDocument = Object.prototype.hasOwnProperty.call(globalThis, "document");
  const previous = globalThis.document;
  globalThis.document = {
    querySelectorAll(sel) {
      return sel === "a[data-chord]" ? [anchor] : [];
    },
  };
  try {
    assert.equal(upgradeChordLinks(), 1);
    assert.equal(anchor.dataset.chordUpgraded, "true");
  } finally {
    if (hadDocument) globalThis.document = previous;
    else delete globalThis.document;
  }
  assert.throws(() => upgradeChordLinks(null), TypeError);
});

test("CLI supports render, nashville, transpose --capo, and lint exit codes", () => {
  const svg = execFileSync(process.execPath, [CLI, "render", "ukulele", "G7"], { encoding: "utf8" });
  assert.match(svg, /^<svg /);

  const nns = execFileSync(process.execPath, [CLI, "nashville", "| G D/F# | Em7 C |", "--key", "G"], {
    encoding: "utf8",
  });
  assert.equal(nns.trim(), "| 1 5/7 | 6m7 4 |");

  const shifted = execFileSync(
    process.execPath,
    [CLI, "transpose", "[Bb]One [Eb]two [F]three [Gm]four", "--semitones", "0", "--capo"],
    { encoding: "utf8" },
  );
  assert.match(shifted, /Capo 3: G C D Em \(0 barres\)/);

  const okLint = execFileSync(
    process.execPath,
    [CLI, "lint", JSON.stringify({ frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null] })],
    { encoding: "utf8" },
  );
  assert.equal(okLint.trim(), "valid");

  assert.throws(() =>
    execFileSync(
      process.execPath,
      [CLI, "lint", JSON.stringify({ frets: [1, 3, 3, 0, 1, 1], fingers: [1, 3, 4, null, 1, 1], barre: 1 })],
      { stdio: "pipe" },
    ),
  );
});
