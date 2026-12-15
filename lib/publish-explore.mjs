// What goes on the public page: the explore page with a note that it is an unofficial experiment from a fork.
// Pure function; scripts/publish-explore.mjs copies the folder and calls it.
export const FORK_NOTE = "Unofficial experiment from a fork of Mardi Gras Mambo. Check the organizer's page before you go.";

export function withForkNote(html) {
  if (!html.includes("</head>") || !html.includes("</h1>")) throw new Error("the explore page has no head or title to put the note in");
  const style = "<style>.fork-note{font-size:12px;opacity:.92;margin:0 12px;flex:1;text-align:center}@media(max-width:760px){.fork-note{display:none}}</style>";
  return html.replace("</head>", `${style}\n</head>`).replace("</h1>", `</h1>\n  <small class="fork-note">${FORK_NOTE}</small>`);
}

// The page offers the QField project as a download. When no package was built, take the section out so the page
// never links to a file that is not there.
export function withoutDownload(html) {
  return html.replace(/\s*<section id="download">[\s\S]*?<\/section>/, "").replace(/\s*<a class="header-link" href="#download">[^<]*<\/a>/, "");
}

// The statewide places are a separate file. When it was not built, take their section out of the page.
export function withoutStatewide(html) {
  return html.replace(/\s*<fieldset id="statewide">[\s\S]*?<\/fieldset>/, "");
}
