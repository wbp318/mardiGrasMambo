import assert from "node:assert/strict";
import { test } from "node:test";
import { FORK_NOTE, withForkNote } from "../lib/publish-explore.mjs";

test("the note goes in the header and its style in the head, once", () => {
  const html = "<html><head><title>x</title></head><body><header><h1>Map</h1><button>Help</button></header></body></html>";
  const out = withForkNote(html);
  assert.equal(out.split(FORK_NOTE).length - 1, 1);
  assert.match(out, /<\/h1>\s*<small class="fork-note">/);
  assert.match(out, /<style>\.fork-note[^<]*<\/style>\s*<\/head>/);
});

test("a page with no head or title is an error, not a silent skip", () => {
  assert.throws(() => withForkNote("<html><body></body></html>"), /no head or title/);
});

test("the note says it is unofficial and names no one", () => {
  assert.match(FORK_NOTE, /Unofficial/);
  assert.equal(FORK_NOTE.includes(String.fromCharCode(8212)), false);
});
