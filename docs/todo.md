# To do

What is open in this fork and in the pull requests sent upstream, as of 2026-12-19. `docs/fork-guide.md` has the whole fork on one page; fork issue 34 tracks what was sent to others.

## Waiting on the maintainer

- [ ] Upstream pull request 363: seven early Louisiana runs rechecked on their cited pages, for upstream issue 361. CI is green.
- [ ] Upstream pull request 364: nine New Orleans parade times and two new runs, each read on the krewe's own page, for the late-December pass (upstream issue 18). CI is green.

Answering anything on those needs the owner's yes.

## Around 2026-12-26

Upstream issue 361 lists runs the season bot cannot read. The first go stale on 12-26 and the rest by 01-19.

- [ ] Freret: its site was offline for maintenance on 12-18.
- [ ] The Cajun Coast runs: their pages time out.
- [ ] Cullman, Eunice, Opelousas and Tee-Mamou Iota.
- [ ] New Orleans parades that still show no 2027 time, once the late-December lists post (fork issue 28).

How: read the cited page on the day, then `node scripts/add-run.mjs --series <id> --date <same date> --source <existing source> --checked <day>`. Move `checked` only when the page still names the same date. One small upstream pull request per batch, after the owner says yes.

## In this fork

- [ ] Test the QField download on an Android phone and fix the wording if it differs (issue 26).
- [ ] Pin the one hand-added place that has no position (issue 25).
- [ ] Lafayette routes from cited route pages (issue 29); upstream drew its first Acadiana routes on 2026-12-18 (pull request 355), so check what is left first.
- [ ] Rewrite the track-versus-line algorithm in C++ for QGIS core, if the owner wants it (issue 48; QGIS issue 68619). Nothing goes to the QGIS project without a yes.
- [ ] Four New Orleans route traces to compare with the krewes' own route pages (issue 30).
- [ ] Persona check findings (`node scripts/ci/persona.mjs`, 2026-12-19, current build). Not yet fixed in the page:
  - Tab bar labels are 13 px; the checks want 14 px or more for an older reader.
  - Map zoom buttons are 29 by 29 px and the map credit link is 14 px high.
  - "See that day" on Today and five links on About are about 21 px high.
  - Nine controls on the list and seven on a parade page are under 48 px high (the bar for someone who has had a few).
  - Two sentences on About run 45 words.
  - Passed: dark mode text at 7:1 on every screen, one tap to a parade, Today and Where I parked, two to bingo.

## Rules for any of it

- Fork work goes in a pull request inside the fork: CI green, then merge, then refresh the second brain.
- To bring in new upstream data, make one ordinary commit with upstream's tree. A merge of upstream's own commits fails the public record check. Keep every ledger id in `data/ids.json` with its earlier date, keep publishers, and mark withdrawn sources `gone`.
- Nothing public (a release, the explore page, an upstream pull request or comment) without a fresh yes.
