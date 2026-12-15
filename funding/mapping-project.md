# A mapping project: what it could build on

An idea, not a plan. It says what already exists in this repository, the problem a funder would care about, and what is missing before anyone applies.

## The problem

Maps and records of things that matter locally, such as levees, drainage and routes, are often out of date or incomplete, and the people who know them best write them down in words, not in map files. The National Levee Database, for example, may hold about a fifth of the levees that exist ([source](https://eos.org/research-spotlights/algorithm-detects-thousands-of-missing-levees-from-u-s-database)). Updating such records needs three things: reading what a local source says, drawing it as a line a person can check, and getting it to people in the field with no signal.

## What already exists here

| Need | What this repository has | State |
|---|---|---|
| Words to a line | A route is written as a start corner and "along this street to that one"; a script traces it over street data and a person reviews the line. | Built and in use for parade routes (`docs/how-it-works.md`). |
| Checking a line against reality | A QGIS plugin that compares a recorded GPS track with a traced route (share within a tolerance, share covered, farthest drift, the drifting stretches). A QGIS feature request for the same is open with the QGIS project. | Built and tested. |
| Field collection with no signal | An offline QField project: layers, a street map built from open data, cards for each feature, checked to read only from its own file. | Built and tested on an iPhone. |
| Showing it to others | A layered web map, public on GitHub Pages, with a downloadable offline project. | Built and live. |
| Keeping facts honest | Every fact cites a page; a time or date with no source is empty; another source's list is a lead, never a source. | Rules in `docs/fork-guide.md`. |
| Watching sources | A daily script that reads each cited page and flags changes. | Built upstream. |

## Where it does not fit yet

- These tools were built for parades. Applying them to levees or fields means new data, a different kind of source, and domain review by people who maintain levees. None of that exists yet.
- A funder will want evidence: a small, real pilot area, a named local sponsor (a parish, a levee district or a university), and letters of support.
- Public bodies usually have to be the applicant or a partner for the government programs in [opportunities.md](opportunities.md).

## A candidate sponsor

A public levee district is the natural sponsor: it owns the records and the decisions, and funders ask for its support. The Fifth Louisiana Levee District (East Carroll, Madison, Tensas, Concordia and Avoyelles parishes) is the candidate in the project's home area; see [opportunities.md](opportunities.md). It has not been contacted, and a district board acts by vote.

## Before anyone applies

1. Decide who the applicant is, and whether it is one party or a partnership.
2. Pick a pilot area and a question a local body would pay to have answered.
3. Settle licenses: this repository is MIT; map data from OpenStreetMap is under the Open Database License and needs credit; many open funders require an open license.
4. Check each program's eligibility rules and current deadline at the funder.
5. Keep the private research repository's contents private: share only what is chosen.
