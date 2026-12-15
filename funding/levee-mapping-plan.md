# Mapping a whole levee system: a plan

Proposed, not agreed. This is a way to turn a very large job into steps a levee district could approve one at a time, with a way to know the cost before committing to all of it. Months are a starting guess to be replaced by what the pilot measures. Nothing here has been sent to anyone, and nothing here is an application.

![Timeline: seven phases and two decisions over about two years](levee-plan.svg)

## The job

**Scope:** the levee system of one levee district, for example the Fifth Louisiana Levee District (East Carroll, Madison, Tensas, Concordia and Avoyelles parishes, about 350 miles of levee according to one 2019 news article, to be confirmed with the district).

**Why it is worth doing:** the national levee database may hold only about a fifth of the levees that exist, and most of its data depends on local sponsors to supply it ([source](https://eos.org/research-spotlights/algorithm-detects-thousands-of-missing-levees-from-u-s-database)). A district that has its own current, checked records can send them on, and can use them itself.

**The end state:** every section of the system drawn as a line, checked against a recorded track, reviewed by the district's own staff, and handed over in open formats the district owns, with an offline map crews can use in the field and a routine the district can run each year.

## The one idea that makes it fundable

The biggest unknown in a project this size is cost per mile. The pilot measures it. After a few miles done properly, with the real number of crew-days per mile and the real review time, the whole-system budget is arithmetic and not a guess:

> cost = miles x crew-days per mile x day rate, plus review time, plus tools, plus management

A funder can be shown a finished stretch, a measured cost per mile, and a district that wants the rest. That is a stronger case than a promise.

## Phases

| Phase | Months (proposed) | What happens | What exists at the end |
|---|---|---|---|
| **0. Agree** | 0 to 2 | Talk with the district. Choose the pilot stretch. Settle which entity does the work and who owns the data. Agree how the board approves it. Register for federal awards. | A written pilot agreement and a board decision |
| **1. Pilot a few miles** | 2 to 5 | Turn the district's written descriptions for one stretch into lines, record a track along it, compare, correct with district staff, hand back the data and an offline map. Measure crew-days per mile. | Clean data for the stretch, an offline map, a gaps report, the measured effort per mile |
| **Decision 1** | month 5 | Does the district want to go on? What did the pilot cost per mile? | A go or no-go |
| **2. Inventory and standard** | 5 to 9 | Gather every record the district holds. Set the data standard, including the fields the national levee database uses. Plan the field work by parish and season. | A records inventory, a data standard, a field plan with a real budget |
| **Decision 2** | month 9 | The board approves the field plan and the funding route. | A go or no-go |
| **3. Field capture** | 9 to 19 | Record tracks along the whole system section by section, outside the high-water season, with an offline phone project per section. District staff review each section as it is finished. | Every section recorded and reviewed |
| **4. Quality review** | 11 to 19 | Compare every drawn line with its track, list what disagrees, settle each item with district staff. The district decides what is right. | A reviewed dataset and a record of every disagreement |
| **5. Hand over** | 19 to 22 | Give the district its data, the offline map and a short manual. Support sending the data to the national levee database if the district chooses. Publish the open tools. | Data the district owns, a map, a manual, published tools |
| **6. Keep it current** | 22 to 24 | Set a yearly update cycle the district can run itself, and train its staff. | An update routine and trained staff |

## Who does what

- **The district:** owns the data and the decisions. Provides records, a point of contact, access and staff review. Its board approves each decision by vote.
- **The mapping team:** builds the lines, runs the field capture and the comparison, and keeps the tools working. Never decides what is correct.
- **The Corps and other partners:** receive the data the district chooses to send; the Corps research center may be a research partner.

## Funding by phase

The funding chart ([chart.md](chart.md)) lists every program with its source. In short:

- **Phases 0 and 1** are small enough to fund without a grant: own funds, plus support for the open tools such as NLnet GeoCommons.
- **Phases 2 and 3** are the large ones. The fits are state and federal programs that fund mapping and flood-risk data, mostly through a public applicant: the Louisiana Watershed Initiative's mapping work, the Delta Regional Authority through a parish or the district, and FEMA's flood-mapping partners. The Corps research center's standing call and NSF's small-business program fit the technology side.
- **Phases 5 and 6** can use open-source and small-business money if the tools become a product, and the district's own budget for upkeep.
- Most of these need the district, a parish or a university as applicant or partner. Who applies is the first thing to settle.

## Success measures

- Share of the system's length with a recorded track within a set distance of its drawn line, set with the district before field work starts.
- Number of disagreements found, and share settled with district staff.
- Measured crew-days per mile, and how it changed from the pilot to the last section.
- The district can run the yearly update without outside help.

## Risks, and what to do about each

- **Entity and scope.** The company doing the work may be limited by its own stated purpose. Decide this before the first conversation ends (see the private research repository's rules).
- **A public body.** A district board acts by vote, buys under public procurement rules and keeps public records. Plan for that from the start, and ask the district's attorney about any paid work.
- **Data rights and sensitivity.** The district owns its data. Check which levee information is restricted before anything is published.
- **Field safety.** Crews work on levees. Safety training, access permission and district supervision come first, and high-water season is out of bounds.
- **Accuracy and liability.** This is mapping and records. It is not an engineering, flood or safety assessment and not a substitute for inspections by the district or the Corps.
- **Tool maturity.** The tools were built for parade routes and have not been used on levees. The pilot is where that is tested, and it is the reason for a go or no-go after it.
- **Funding fit.** Government money mostly goes to public bodies. Expect the district to be applicant or co-applicant.

## What this plan does not say

It gives no price, because the pilot is what produces one. It makes no promise of accuracy beyond what the field comparison shows. It names no person. It does not say the district wants this: that is the first conversation.

Source for the plan's drawing: `funding/levee-plan.json`, built by `node scripts/build-levee-plan.mjs`.
