# Louisiana parade research, 2027 season

> **Dated 2026-12-14. Kept as history.** This is what was read before the Louisiana regions went upstream (pull request #279). Since then the maintainer and the weekly season bot have moved most dates; the region files in `data/regions/la-*/` and upstream issue #292 are the current state. Nothing here is a source for the page. Read the cited page again before using any quote.

What was found for the parishes outside the existing New Orleans area region, and how sure each find is. Fat Tuesday 2027 is Feb 9. Nothing here is a date for the page until it is in a region's `events.json` with a source. This file is the working record behind that data.

Reading rules used for every row:

- **Reported**: a tourism office, news list or radio page states it.
- **Expected**: only the usual slot, or a past season's date, is known.
- A date computed from a slot word is never written as a stated date.
- Pages were read by a tool that summarizes, so each key quote is rechecked on the live page before it goes into data.

## How the work fits together

```mermaid
flowchart LR
  R[Research by area] --> S[Sources with a quote and a checked day]
  S --> E[events.json per region]
  E --> C[npm run check]
  W[Route in words] --> T[trace-routes.mjs]
  T --> G[data/routes geojson]
  G --> Q[QGIS review]
  Q --> B[npm run build]
  C --> B
  B --> P[Fork passes CI]
  P --> PR[Pull request to upstream main]
```

## Proposed regions

```mermaid
flowchart TD
  LA[Louisiana] --> N[la-nola: New Orleans area, exists]
  LA --> B[Bayou and River Parishes]
  LA --> SW[Southwest Louisiana]
  LA --> AC[Acadiana: Lafayette, Carencro, Crowley, Church Point, Opelousas published for 2027]
  LA --> CP[Capital and Florida Parishes: Baton Rouge, Plaquemine, Zachary published for 2027]
  LA --> NL[North and Central Louisiana: Shreveport, Alexandria, Monroe, Minden published for 2027]
  B --> B1[Terrebonne: 2027 published]
  B --> B2[Lafourche: 2026 only]
  B --> B3[River Parishes: 2026 or older]
  SW --> S1[Calcasieu: 2027 times published]
  SW --> S2[Jefferson Davis, Beauregard, Allen, Cameron: 2026 only]
```

## Southwest Louisiana

Only Lake Charles has 2027 information. Visit Lake Charles (a tourism list, not an organizer) says the season runs Jan 2 to Feb 9, 2027, and a Talk Radio 960 post gives the new daytime schedule. No organizer is named for any of these parades, so organizer stays empty.

Sources: Visit Lake Charles blog "Mardi Gras Parades & Strolls in Lake Charles, Southwest Louisiana"; Talk Radio 960 "Lake Charles Mardi Gras 2027 change"; NWS Lake Charles Mardi Gras calendar (2026); Visit Jeff Davis "Plan your Mardi Gras" (2026).

### Lake Charles (Calcasieu), 2027

| Parade | Slot as the source words it | 2027 time | Route as published | Status |
|---|---|---|---|---|
| Krewe of Krewes | Mardi Gras, Feb 9 | 3:00 pm | Event Center, W. Pine St., Ryan St., ends at Sale Rd. | Reported |
| Motor Gras | Mardi Gras | 1:00 pm | Ryan St. | Reported |
| Jeeps on Parade | Mardi Gras | noon | Ryan St. | Reported |
| Second Line Stroll | Mardi Gras | 11:00 am | Mill and Ryan Sts., down Ryan St. to 7th St. | Reported |
| Merchants' Parade | Friday before Mardi Gras | 7:00 pm | Event Center to W. Pine St., Ryan St., Sale Rd. | Expected |
| Lighted Boat Parade | Saturday before Mardi Gras | 7:00 pm | Eastern shore of the lakefront | Expected |
| Krewe of Barkus | Saturday before Mardi Gras | none | Ryan St. and Broad St. | Expected |
| Krewe of Omega | Saturday before Mardi Gras | 2:00 pm | Event Center, Broad St., Enterprise Blvd., Mill St. | Expected |
| Children's Day Parade | Sunday before Mardi Gras | none | Ryan St. to Sale Rd. | Expected |
| Children's Mardi Gras Stroll | Saturday before Mardi Gras | 9:00 am | From Millennium Park | Expected |
| Oak Park Elementary parade | Friday before Mardi Gras | 12:30 pm | none | Expected |
| Parade and Zydeco Dance | Two weeks before Mardi Gras | noon | Event Center, Broad St., Enterprise Blvd., Mill St. | Expected |

The times moved earlier for 2027 so every event is in daylight (radio post). The 2026 times were later in the day, so a 2026 time is not carried forward.

### Other Southwest Louisiana towns

All 2026 only, so the 2027 date is Expected.

| Parade | Town and parish | 2026 | Note |
|---|---|---|---|
| Iowa Chicken Run | Iowa, Calcasieu | Feb 17, parade at 10 am | Starts at the Knights of Columbus hall, west on Hwy 90 |
| Vinton Chicken Run Parade | Vinton, Calcasieu | page says Jan 30, year not stated | Starts at Ted Lyons Ballpark. Unverified year |
| Welsh Run, Parade and Street Dance | Welsh, Jefferson Davis | Sat Jan 31, 10 am | No route |
| Lake Arthur Run and Parade | Lake Arthur, Jefferson Davis | Sat Feb 7, 8 am | No route |
| Jennings Mardi Gras Parade | Jennings, Jefferson Davis | Sat Feb 14 | City of Jennings. No route |
| Elton Courir de Mardi Gras | Elton, Jefferson Davis | Sat Feb 14, 8 am | Town of Elton. A run, no street route |
| Grand Marais Courir | Jefferson Davis | Feb 15 | Time not stated |
| DeRidder Mardi Gras | DeRidder, Beauregard | Sat Feb 14, parade 4 pm | No route |
| Krewe de Pardi Gras | Oberlin, Allen | Sat Jan 31, parade 1 pm | No route |
| Metro Soileau Chicken Run | Oberlin, Allen | Mon Feb 16, 10 am | A run, no street route |

Not added, nothing current found: Sulphur (last page is from 2018), Westlake, Moss Bluff, Kinder, Oakdale, Leesville, Cameron (the South Cameron courir had no run planned in 2024). The Twelfth Night kickoff in Lake Charles was seen only in a search snippet.

## Bayou and River Parishes

### Terrebonne, 2027 (published)

Source: Explore Houma, Mardi Gras page, heading "2027 Parades" (the parish tourism office). Routes are a picture only, so every route is "none published". Corroborated for 2026 by an Explore Houma blog post of Jan 14, 2026.

```mermaid
gantt
  title Terrebonne 2027 parades (times as published)
  dateFormat YYYY-MM-DD
  axisFormat %b %d
  section Houma West Side
  Hercules 6pm            :2027-01-29, 1d
  Aquarius 6:30pm         :2027-01-30, 1d
  Hyacinthians 12:30pm    :2027-01-31, 1d
  Aphrodite 6pm           :2027-02-05, 1d
  Terreanians 12:30pm     :2027-02-07, 1d
  Cleopatra 6pm           :2027-02-08, 1d
  Houmas 1pm              :2027-02-09, 1d
  section Houma East Side
  Krewe of Mardi Gras 6:30pm :2027-02-06, 1d
  section Chauvin and Montegut
  Tee Caillou 12pm        :2027-01-30, 1d
  Montegut 2pm            :2027-02-07, 1d
  Bonne Terre 4:30pm      :2027-02-09, 1d
```

Titans (Jan 31) and Kajuns (Feb 9) are listed as following another parade, with no time of their own.

One conflict: a 2026 list in 225 Baton Rouge puts Hyacinthians on Feb 7 at 6:30 pm and Aphrodite on Feb 6, where Explore Houma has Feb 8 at 12:30 pm and Feb 13. The local tourism office page is used.

### Lafourche, 2026 only

Source: 225 Baton Rouge, Jan 6, 2026, "dates and start times are as of press time and are subject to change". No routes. 2027 is Expected from each parade's slot.

| Parade | Town | 2026 |
|---|---|---|
| Krewe of Versailles | Larose | Feb 7, 12 pm |
| Krewe of Ambrosia | Thibodaux | Feb 8, 2 pm (WAFB disagrees: after Cleophas) |
| Krewe of Shaka | Thibodaux | Feb 8, 12:30 pm |
| Krewe Des Couyons | Golden Meadow | Feb 8, 1 pm |
| Krewe of Athena | Golden Meadow | Feb 13, 7 pm |
| Krewe of Apollo | Lockport | Feb 14, 12 pm |
| Le Krewe du Bon Temps | Larose | Feb 14, 6:30 pm |
| Krewe of Cleophas | Thibodaux | Feb 15, 12:30 pm |
| Krewe of Chronos | Thibodaux | Feb 15, 2 pm |
| Krewe of Nereids | Golden Meadow | Feb 15, 6 pm |
| Krewe of Gheens | Golden Meadow or Gheens (sources differ) | Feb 17, 11 am |
| Krewe of Neptune | Golden Meadow | Feb 17, 12 pm |
| Krewe of Ghana | Thibodaux | Feb 17, 1 pm |
| Krewe of Choupic | Chackbay | Feb 17, 1 pm |
| Grand Isle Mardi Gras Parade | Grand Isle | Feb 15, 1 pm |

Grand Isle is the one Lafourche parade with a route in words, on the Town of Grand Isle's own events page: starts at the corner of Blackberry and Highway 1, ends at the end of Oak Lane.

### River Parishes, 2026 or older

| Parade | Town and parish | Latest date found | Note |
|---|---|---|---|
| Krewe of Lul | Luling, St. Charles | Sat Feb 14, 2026, noon | Route in words: Winnwood Shopping Center on Paul Maillard Road, Hwy 52, Hwy 18 (Sugarhouse Road), Angus Drive, back to Hwy 52 |
| Krewe of Des Allemands | Des Allemands, St. Charles | Feb 15, 2026 | No time |
| Krewe of Tohwahpahsah | Reserve, St. John | Feb 14, 2026, 12 pm | Traditional route, no streets |
| Krewe of Du Monde | LaPlace, St. John | Feb 15, 2026, 11 am | |
| Krewe of Dage | LaPlace, St. John | Feb 15, 2026, follows Du Monde | |
| Krewe of M.A.C. | Gramercy and Lutcher, St. James | Fat Tuesday afternoon | 2018 route only. 2025 page was unreadable |
| Krewe of Dville | Donaldsonville, Ascension | Sun Jan 4, 2026 | A January parade. Marchand Street to Mississippi Street |

Not found: parades for Destrehan, Norco, Hahnville, St. Rose, Edgard, Garyville, Vacherie, Convent, Paulina, Raceland, Galliano, Cut Off, Schriever, Gray, Bourg. A Napoleonville parade was seen in a snippet only.

## North and Central Louisiana

Eleven parades have a 2027 date on a page. Shreveport-Bossier dates come from Visit Shreveport-Bossier's Mardi Gras page (a tourism bureau list, read through a summarizing tool). Alexandria's come from the Alexandria Mardi Gras Association's own site, and Minden's from Minden Main Street's own page, so those two are organizer pages and can be Confirmed once reread.

| Parade | Town and parish | 2027 | Time and route | Source kind |
|---|---|---|---|---|
| Krewe of Sobek | Shreveport, Caddo | Sat Jan 16 | None. 2026 listing said downtown, 2027 says the Fair Grounds | Tourism list |
| Krewe of Harambee | Shreveport, Caddo | Mon Jan 18 | None for 2027. 2026: 1 pm, Milam and Common, east, north on Edwards, west on Texas, to Sprague, ends at Douglas | Tourism list, news for 2026 |
| Krewe of Centaur | Shreveport, Caddo | Sat Jan 30 | 3 pm per a city and krewe agreement for 2025 to 2027. Clyde Fant Parkway at Lake Street to East Kings Highway | Tourism list, radio news of the agreement |
| Krewe of Barkus and Meouxrewe | Louisiana Downs, Bossier Parish | Sun Jan 31 | None | Tourism list |
| Krewe of Gemini | Shreveport, Caddo | Sat Feb 6 | 3 pm per the same agreement, same route as Centaur | Tourism list, radio news of the agreement |
| Krewe of Highland | Shreveport, Caddo | Sun Feb 7 | None for 2027 | Tourism list |
| Classic Cars and College Cheerleaders | Alexandria, Rapides | Fri Feb 5 | 5 pm. Murray, Fifth Street, Jackson, Third Street to St. James Street | Organizer |
| Children's Parade | Alexandria, Rapides | Sat Feb 6 | 10 am. Same route | Organizer |
| Krewes Parade | Alexandria, Rapides | Sun Feb 7 | 2 pm. Texas Avenue, Masonic, Memorial, North Boulevard, Sam's Club | Organizer |
| Mardi Gras Fasching Parade | Minden, Webster | Sat Jan 23 | 2 pm. No route | Organizer |
| Krewe of Janus | West Monroe to Monroe, Ouachita | Jan 30 (page states no weekday) | No time. Route is a picture only | Tourism bureau |

Not used as dates: a Fat Tuesday children's parade listed for Highland on Feb 9 (the entry repeats the Highland text, so the place may be wrong), and two Natchitoches aggregator listings (Dionysos Feb 14, Krewe of the 9 Feb 21) that fall after Fat Tuesday.

### 2026 or older only (2027 Expected)

| Parade | Town and parish | Latest | Notes |
|---|---|---|---|
| Krewe de Riviere | West Monroe to Monroe | Sat 2026, 3 pm | Sources disagree: Jan 30 or Feb 7. Natchitoches Street, Trenton Street, Stella and Mill, Lea Joyner Bridge |
| Krewe of Janus Children's Parade | Monroe | 2026, 10 am | Pecanland Mall |
| Krewe of PAWS pet parade | West Monroe | Sat Feb 7, 2026, noon | Commerce and Wood, then Trenton Street. Pets |
| Pineville Night of Lights | Pineville, Rapides | Fri Feb 6, 2026, 7 pm | City of Pineville. Main Street to the split at Donahue Ferry Road and Military Highway |
| Krewe of Dionysos | Natchitoches | Sat Feb 14, 2026, 6 pm | Route in words from the Natchitoches Parish Journal |
| Krewe of Wag-uns | Natchitoches | Sat Feb 14, 2026, 3 pm | Kids and pets. Washington Street, south on Front Street |
| Cloutierville parade | Natchitoches Parish | Sat Feb 22, 2025, 2 pm | 2026 article seen in search only |
| Marksville Mardi Gras Parade | Marksville, Avoyelles | Sun Feb 8, 2026, 1 pm | Rotary Club of Avoyelles with Krewe of Cyllenius. Route in words |
| Plaucheville Elementary parade | Plaucheville, Avoyelles | Fri Feb 13, 2026, 1:30 pm | Starts at the school |
| Children's Extravaganza | Echo, Avoyelles | Sat Feb 14, 2026, 3 pm | St. Frances de Sales Church |
| Chamber of Commerce parade | Leesville, Vernon | Feb 14, year not stated, 2 pm | Third Street downtown |
| Lake Bistineau parade | Doyline, Webster | Sat Feb 14, 2026 | Doyline United Methodist Church |

Not added, unverified: Krewe of Vidal (last year seen was 2024), Ruston's downtown parade (page unreadable), Krewe of Excellence, and Farmerville (a tailgate, not a parade). Nothing found for Bunkie, Winnfield, Many, Lake Providence or Ferriday.

## Capital Region and Florida Parishes

Eleven parades have a 2027 date. Most come from Visit Baton Rouge and the Downtown Development District (tourism and downtown lists), and several also appear on the krewe's own site. Orion, Spanish Town, Comogo and Zachary have an organizer page that states the 2027 date, so those can be Confirmed after a direct reread. No courir or trail-ride run was found. Routes are mostly a picture or a link, so most are "none published".

| Parade | Town and parish | 2027 | Time | Route in words |
|---|---|---|---|---|
| Mystic Krewe of Mutts | Baton Rouge, East Baton Rouge | Sun Jan 24 | Lists disagree (10 am to 4 pm, or 2 to 4 pm) | none |
| Krewe of Artemis | Baton Rouge | Fri Jan 29 | 7:30 pm per the downtown list, 7:00 per Visit BR | none |
| Krewe of Orion | Baton Rouge | Sat Jan 30 | 6:30 pm | none |
| Krewe of Oshun | Scotlandville, East Baton Rouge | Sat Jan 30 | Parade noon, festival 2 pm | New route in the works |
| Le Krewe Mystique de la Capitale | Baton Rouge | Sat Jan 30 | 2 to 4 pm | none |
| Mid City Gras | Baton Rouge | Sun Jan 31 | 2 to 5 pm (Visit BR) | North Boulevard and 19th Street to Baton Rouge Community College |
| Krewe of Southdowns | Baton Rouge | Fri Feb 5 | not listed | 2026: Glasgow Middle School to Acadian-Perkins Shopping Center |
| Spanish Town | Baton Rouge | Sat Feb 6 | noon | none in text |
| Zachary Mardi Gras Parade | Zachary | Sun Feb 7 | none | 2026: Church Street Park, Main Street, to Ridgeway |
| Krewe of Comogo | Plaquemine, Iberville | Sun Feb 7 | 7 pm | Main Street and Hwy 1, south to Belleview Drive, west to the Carl F. Grant Civic Center |
| Krewe of Shenandoah | Baton Rouge | Mon Feb 8 | 6:30 pm | Starts at Jones Creek Road and Tiger Bend |

The Iberville tourism page lists Royal Krewe of Royalty, Maringouin, St. Gabriel and White Castle with "Date TBA".

### 2026 or older only (2027 Expected)

| Parade | Town and parish | Latest | Notes |
|---|---|---|---|
| Krewe of Omega | Hammond, Tangipahoa | Fri 2026, 6:30 pm | Organizer says 2027 information comes in fall 2026. Sources disagree on the 2026 date (Jan 29 or Feb 6) |
| Krewe of Odysseus | Franklinton, Washington | Fri Feb 6, 2026, 6 pm | Town page is stale |
| Krewe of MCCA | Bogalusa, Washington | Sat Feb 14, 2026, 1 pm | |
| Krewe of Ascension Mambo | Gonzales, Ascension | Sat Feb 7, 2026, 2 pm | Irma Boulevard and East Cornerview to Highway 30 |
| Krewe of Dville | Donaldsonville, Ascension | Sun Jan 4, 2026 | Marchand Street to Mississippi Street. Date and weekday disagree across sources |
| Krewe of Denham Springs | Denham Springs, Livingston | Sat Jan 31, 2026, 3 pm | Denham Springs High School, Range Avenue, Veterans Boulevard |
| Krewe of Barkus | Walker, Livingston | Sat Feb 22, 2025, 11 am | Pets. Sidney Hutchison Park |
| Krewe of Tickfaw boat parade | Tickfaw River | Sat Feb 7, 2026, 1 pm | Boats |
| Mardi Gras in the Country | Greensburg, St. Helena | Sat Feb 21, 2026, 10:30 am | Parade then a trail ride |
| Krewe de Canines | St. Francisville | Jan 24, 2026 | Dog parade |
| Community Center Carnival Club | New Roads, Pointe Coupee | Tue Feb 17, 2026, 10 am | Fat Tuesday |
| New Roads Lions Club parade | New Roads | Tue Feb 17, 2026, 1 pm | Fat Tuesday |
| Krewe of Chemin Neuf | New Roads | Sat Jan 31, 2026 | Start time differs by source |
| Livonia Carnival Association | Livonia, Pointe Coupee | Sun Feb 15, 2026 | |
| Erwinville parade | Erwinville, West Baton Rouge | Tue Feb 17, 2026, noon | Flynn Road along Section Road |
| Addis Fireman's parade | Addis, West Baton Rouge | Sat Feb 7, 2026, 1 pm | |
| Krewe of Good Friends of the Oaks | Port Allen | Sun Feb 15, 2026, 1 pm | |

Left out as unverified: Kentwood (snippet only), Krewe of Diversion boat parade (2025 only), and the Clinton parade, which had an incident in January 2026 and may not roll again.

## New Orleans area gap check

No 2027 schedule is posted yet for Jefferson, the West Bank or most of the Northshore. The Jefferson Parish and Visit the Northshore pages say 2027 but hold no parade dates (the Jefferson schedule is an image). The existing 76 entries were checked and none was found defunct or renamed.

| Candidate | Town and parish | Latest | Notes |
|---|---|---|---|
| Krewe of Driftwood | Kenner, Jefferson | Sat Jan 24, 2026, 1 pm (Kenner city pages) | Starts at Gelpi and Madrid Avenue. One news list says 11 am |
| Krewe of Kuties | Gretna, Jefferson | Sat Jan 24, 2026, 2 pm (Gretna city page) | Walking, kids. Huey P. Long Avenue from 3rd to 8th Street and back |
| Krewe du Kenner | Kenner | Mon Feb 16, 2026 (Lundi Gras) | Wagon floats inside a city celebration. Decide if it counts |
| Algiers Mardi Gras Festival parade | Algiers, Orleans | Sat Jan 24, 2026 | News only, the parade is unnamed. A festival, so low confidence |
| Mystic Krewe of Covington | Covington, St. Tammany | Tue Feb 17, 2026, 11 am | Tourism list. Same Fat Tuesday route as the Lions Club parade |
| Krewe du Pooch | Mandeville | Sat Feb 28, 2026, noon | Dog walk on the lakefront |
| Krewe de Paws of Olde Towne | Slidell | Sat Feb 7, 2026, 10 am | Dog parade. Check whether the existing "Olde Towne" is a different Fat Tuesday wagon parade (Krewe of Kidz) |

Corrections for the existing data:

- Krewe of Bilge, Slidell: the Jan 31, 2026 date moved to Feb 28, 2026. Do not treat Jan 31 as the usual date.
- Krewe of Tchefuncte boat parade: noon on one list, 1 pm on another.
- Mande Milkshakers is the "Mande Kings Day Parade", held the Saturday nearest Jan 6.
- Nyx lost its New Orleans permit in May 2024 and is absent from the 2026 and tentative 2027 lists, so it stays out.

Not added: Mystic Kings (no source opened), and every name from the audit prompt with no evidence of a current parade. Nothing was found for Plaquemines, Violet, Arabi, Westwego, Harvey, Avondale or Terrytown. The tentative 2027 Orleans times on dionfest.com are worth rechecking against the City Council in January.

## Acadiana

About 25 entries have a 2027 date. The Greater Southwest Louisiana Mardi Gras Association's own page (Lafayette), the Carencro Mardi Gras Association's own page and the Eunice festival's own page are organizer pages. Acadia Parish tourism and the St. Landry Parish Tourist Commission are the richest lists but are not the organizers. Courirs (country runs) have no fixed street route, so they are tagged as runs and carry the parade that ends them where there is one.

| Parade | Town and parish | 2027 | Time | Route in words | Source kind |
|---|---|---|---|---|---|
| Carencro Mardi Gras Parade | Carencro, Lafayette | Jan 23 | 11 am | Carencro High School to the Carencro Community Center | Organizer |
| Lafayette Kick-Off (Krewe Allons) | Lafayette | Fri Feb 5 | 6:30 pm | 2027 not readable. 2026: Pontiac Point to Cajun Field | Organizer |
| Lafayette Children's Parade | Lafayette | Sat Feb 6 | 12:30 pm | 2026: Lafayette Street and West Vermilion Street to Cajun Field | Organizer |
| Krewe of Bonaparte | Lafayette | Sat Feb 6 | 6:30 pm | as above | Organizer |
| Monday Night Parade | Lafayette | Mon Feb 8 | 6:00 pm | as above | Organizer |
| King Gabriel's Parade | Lafayette | Tue Feb 9 | 10:00 am | as above | Organizer |
| Lafayette Mardi Gras Festival Parade | Lafayette | Tue Feb 9 | 1:00 pm | as above | Organizer |
| Independent Parade | Lafayette | Tue Feb 9 | 2:30 pm | as above | Organizer |
| Carnival d'Acadie | Crowley, Acadia | Tue Feb 9 | 1 pm | Historic Main Street | Parish tourism |
| Rayne parade and cookoff | Rayne, Acadia | Jan 31 | none | none | Parish tourism |
| Courir de Mardi Gras (65th) | Church Point, Acadia | Sun Feb 7 | Run 8 am, Main Street parade 1 pm | Clubhouse on East Ebey Street, countryside, Main Street | Parish tourism |
| Children's Courir (26th) | Church Point | Sat Feb 6 | Run 10 am, parade 1 pm | Clubhouse, then Main Street | Parish tourism |
| Tee-Mamou Iota festival | Iota, Acadia | Tue Feb 9 | Run arrives 2:30 pm | Duson Avenue | Parish tourism |
| Tee-Mamou Courir | Basile | Men Feb 9, women Feb 6 (year not on the line) | none | Leaves Fruge Barn | Parish tourism |
| Courir de L'anse | Morse, Acadia | Sat Jan 30 (year not stated) | All day | none | Parish tourism |
| Opelousas Mardi Gras Parade | Opelousas, St. Landry | Tue Feb 9 | 11 am to 2 pm | Le Vieux Village, East Landry Street, to the Yambilee Building | Parish tourism |
| Eunice Courir and Chicken Run | Eunice, St. Landry | Tue Feb 9 | none | Countryside | Parish tourism, festival page |
| Eunice Lil' Mardi Gras | Eunice | Sat Feb 6 | Run 9 am, downtown kids parade 3 pm | Downtown | Parish tourism |
| Cankton Courir | Cankton, St. Landry | Sat Feb 6 | 7 am to 6 pm | Landon Pitre Memorial Park | Parish tourism |
| Lebeau Mardi Gras Festival | Lebeau, St. Landry | Jan 16 | 1 pm | none | Parish tourism |
| La Riviere Chicken Run and Parade | Krotz Springs, St. Landry | Sat Feb 6 | 9 am | none | Parish tourism |
| Lil La Riviere children's parade | Krotz Springs | Fri Jan 29 | 6 pm | none | Parish tourism |
| Grand Marais Mardi Gras Parade | Jeanerette area, Iberia | Sun Feb 7 | 11 am to 4 pm | none | Parish tourism |

Eunice's festival page gives only "February 5 to 9, 2027" and "lineup coming soon". St. Martinville's Newcomers Club asked the council to hold Feb 7, 2027 for a parade and the council agreed, but that is a tentative reservation from a news report, and the town's 2026 parade was reported cancelled, so it is not a date yet.

### 2026 or older only (2027 Expected)

| Parade | Town and parish | Latest | Notes |
|---|---|---|---|
| Krewe des Canailles | Lafayette | Fri Feb 6, 2026, 7 pm | Walking. City of Lafayette page |
| Krewe of Rio | Lafayette | Sat Feb 7, 2026, 6:30 pm | |
| Scott Mardi Gras Parade | Scott, Lafayette | Sat Feb 7, 2026, 11 am | Search summary only |
| Youngsville parade | Youngsville, Lafayette | Sat Feb 14, 2026, 11 am | Sports Complex |
| Bayou Mardi Gras Parade | New Iberia | Sat Jan 17, 2026, 4 pm | Historic Main Street |
| Krewe of Adonis | Morgan City, St. Mary | Fri Feb 13, 2026, 7 pm | Route in words in the Cajun Coast PDF |
| Baldwin parade | Baldwin, St. Mary | Sat Feb 14, 2026, 1 pm | Route in words |
| Krewe of Dionysius | Berwick, St. Mary | Sat Feb 14, 2026, 2 pm | Route in words |
| Krewes of Galatea, Nike, Hannibal | Morgan City | Sun Feb 15, 2026 | 2 pm, 2:30 pm, 2:45 pm |
| Krewe of Amani | Patterson, St. Mary | Mon Feb 16, 2026, 1 pm | Route in words |
| Krewe of Hera | Morgan City | Mon Feb 16, 2026, 7 pm | |
| Siracusaville parade | St. Mary | Tue Feb 17, 2026, 1 pm | Route in words |
| Franklin Mardi Gras Parade | Franklin, St. Mary | Tue Feb 17, 2026, 1 pm | Route in words |
| Krewe of Hephaestus | Morgan City | Tue Feb 17, 2026, 2 pm | Sixth and Sycamore to the Auditorium |
| Mamou Courir | Mamou, Evangeline | 2026 | The north side events were cancelled in 2026 only per a snippet |
| Krewe Chic-a-la-Pie | Kaplan, Vermilion | Mardi Gras Day pattern | No 2026 or 2027 page |

Not added, nothing readable: Broussard, Breaux Bridge, Abbeville, Gueydan, Washington, Sunset, Ville Platte, Jeanerette's Krewe of Ezana and Loreauville's parade (both reported cancelled), and Lake Fausse Pointe. Lafayette Travel's own page contradicts itself on years, so it is not used.

## What went into the data

Every run was checked against the live page it cites before it was written: each parade's name, and its date wherever the page words one, had to be found in the page text. Anything that failed was fixed or dropped. 122 parades are in the five new regions, plus 4 added to the New Orleans area.

```mermaid
pie title 2027 date, 122 parades in five new regions
  "Confirmed on the organizer's own page" : 16
  "Reported by tourism or news" : 44
  "Expected from the usual slot" : 62
```

| Region | Parades | Confirmed | Reported | Expected |
|---|---:|---:|---:|---:|
| Acadiana | 34 | 8 | 13 | 13 |
| Bayou and River Parishes | 30 | 0 | 13 | 17 |
| Baton Rouge and the Florida Parishes | 22 | 4 | 7 | 11 |
| North and Central Louisiana | 16 | 4 | 7 | 5 |
| Southwest Louisiana | 20 | 0 | 4 | 16 |

Confirmed here means the organizer's own page states the 2027 date: Carencro, the Lafayette association, Krewe of Orion, Spanish Town, Zachary, Comogo, the Alexandria association and Minden Main Street. A Reported date comes from a tourism office or news. An Expected date is worked out from last season's day and shown with last season's source.

Left out after checking: Tickfaw boat parade (the cited page never names it), Hammond's Krewe of Omega (its 2026 date disagrees between sources), Donaldsonville (date and weekday disagree), Ambrosia in Thibodaux (two sources, two dates), Gheens (town unclear), Rayne's cookoff is kept but its day or night tag is assumed, and every parade whose only evidence was a search snippet. Events held after Fat Tuesday (Greensburg, Krewe du Pooch) are left out because a season ends on Fat Tuesday.

Tags assumed where no time was published, so the day or night filter is a guess for these: Rayne, Krewe of Sobek, Krewe of Harambee, Krewe of Barkus and Meouxrewe, Krewe of Highland, Mystic Krewe of Mutts and Livonia.

Routes: four are traced from words and drawn on the map, marked unreviewed: the Krewe of Krewes and Merchants' route, the Ryan Street route, the Second Line Stroll (all Lake Charles) and the Alexandria downtown route. Their maps are cut for the two regions they sit in. Routes written in words stay in words where the source names only a start and an end, a place instead of a corner, or streets that do not meet in the open data (Shreveport, Comogo, Grand Isle, Marksville, Natchitoches and the rest).

## Open checks

- Find an organizer or city page for each Reported parade so it can become Confirmed. Most krewes in the Bayou and Southwest have none yet.
- Have someone who knows each traced route read it against its sources before it is marked reviewed.
