import assert from "node:assert/strict";
import { test } from "node:test";
import { FORK_NOTE, withForkNote, withoutDownload, withoutStatewide } from "../lib/publish-explore.mjs";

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

test("the download section can be taken out, leaving the rest of the page", () => {
  const html = '<aside><section>a</section>\n  <section id="download"><h2>x</h2><p><a href="m.zip">y</a></p></section>\n  <section class="legal">b</section></aside>';
  const out = withoutDownload(html);
  assert.equal(out.includes("m.zip"), false);
  assert.ok(out.includes("<section>a</section>") && out.includes('<section class="legal">b</section>'));
  assert.equal(withoutDownload("<p>no section</p>"), "<p>no section</p>");
  const header = withoutDownload('<header><h1>x</h1>\n  <a class="header-link" href="#download">Offline phone file</a>\n  <button>b</button></header>');
  assert.equal(header.includes("header-link"), false);
  assert.ok(header.includes("<button>b</button>"));
});

test("the statewide section can be taken out when its data was not built", () => {
  const html = '<aside><fieldset id="a">x</fieldset>\n    <fieldset id="statewide"><legend>s</legend><p>n</p></fieldset>\n    <fieldset id="b">y</fieldset></aside>';
  const out = withoutStatewide(html);
  assert.equal(out.includes("statewide"), false);
  assert.ok(out.includes('<fieldset id="a">x</fieldset>') && out.includes('<fieldset id="b">y</fieldset>'));
});
