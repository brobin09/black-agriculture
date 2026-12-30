# Black Agriculture — North Carolina Through Time

Independent public-history research exhibition modeled on Black Durham. An independent public-history exhibit, not an official NC A&T site. Live website: https://brobin09.github.io/black-agriculture/.

## Run locally
Open `index.html` in a modern browser. All interactive data and images are local; original archival links require an internet connection. For a single-file version, use the accompanying `Black-Agriculture-Through-Time.html`.

## Contents
- 100 modern county boundaries (Plotly public GeoJSON data, North Carolina features only).
- 59 county location facets from NC State's 2,305-record African American agricultural extension workers subject index.
- 114 county annual-report catalog records; date periods normalized to report ending years.
- 42 priority NFA and related records, including source scans inspected for the 1935 vocational agriculture map and C. E. Dean's June 1958 weekly report.
- 7,682 title-index records from all 77 pages of NC A&T's NFA documents catalog. No full-text archive search is claimed.
- 1934–35 historical departmental map and 1958 teacher-trainer report: NC A&T Digital Collections; direct record links included in the exhibition.

The dated Extension-report view depicts available report records, not a continuous census of service. The all-year view maps archive density rather than institutional activity. The 1935 map's hand-colored marks have not been geocoded. The 1958 workshops are represented at county level, not precise locations. The 1936 proposals, 1959 membership roster and 1960 school list are archive leads, not contents transcribed from their originals. A catalog record naming “Robertson County” is withheld from county mapping pending verification.

## Publication and reuse
Public release uses static HTML, CSS and JS on GitHub Pages. The original archival scans are not redistributed: the [NC A&T record](https://digital.library.ncat.edu/documents/70) identifies the university as the copyright holder, so the site links to the original records and shows original source summaries instead. County geography, cited research, and CSV data remain available.

## Files
- index.html, style.css, atlas.js, data.js
- assets/ — county GeoJSON only; archival scans are linked
- data/ — exportable CSV datasets

## NFA–Extension focus (revised December 29, 2026)
- 66 evidence observations across 60 unique archival records, with 25 counties associated. Includes 7 mapped participation observations from 3 verified event records and 13 broader full-text search leads. No count is a census.
- Original Extension report scans: Nash 1953 image 4 (two school-linked NFA quartets); Bertie 1952 image 24 (four counties, NFA and 4-H combined); Bertie 1955 image 14 (three unnamed Bertie NFA teams and one 4-H team). See NFA-Extension-Evidence.csv for URLs, statements and limits. The reports were found via NC State's exact-phrase search “New Farmers of America”; search for “New Farmers” yielded 13 further records with unreviewed context.
- Eight research questions are included in each county dossier. Race-specific farm tenure and output, complete chapter membership and surviving sites are not established; each question identifies the evidence needed.
- County colors distinguish verified participation from local correspondence, independent chapter and Extension records, vocational outreach and unreviewed search leads. All dates / year comparison view uses observations, not counts of people. The 1946 roster and related NC A&T catalog scans remain untranscribed where PDF access failed.

## Separate NFA–Extension page
The main atlas is `index.html`; `nfa-extension.html` focuses on NFA participation, with a dedicated time/map view, county evidence dossiers, verified events and searchable source register. Both pages use the same data and shared interactive code. County links carry the county selection and year to the other page. Main atlas preserves the eight broader research questions. Open index.html locally or use the published site.

## Wider statewide NFA and orphanage network (research expansion)
The separate NFA page now adds a statewide history chronology and a 174-entry evidence/discovery register. The 1944–45 orphanage report (DigitalNC record 240781, OCR mirror at Internet Archive) supplies 69 explicitly NFA-labeled donor-ledger headings and 6 other school headings; individual OCR transcriptions require scan verification. County assignments use named localities/schools where reasonably identifiable; ambiguous places remain unassigned. The report does not establish Extension participation. Its audit distinguishes $13,000 maturity value from $9,637 then-current value of 13 bonds, 8 contributed in the reporting year. Related annual reports and scrapbook, NC FFA state convention and program links, 50 DigitalNC yearbook leads and the first 20 newspaper page search hits remain labeled as unreviewed leads. A discovery search hit is not proof of a chapter or program. The new register is downloadable as CSV and searchable on the NFA page. This repository is the public release.


## Chapter-year-source map
The new chapter map indexes named NFA or predecessor New North State Farmers chapters and school-linked NFA groups, with each row providing a date or reporting period, linked archival source, evidence status, location basis and named people where available. It combines the 30 NC A&T named chapter observations, 2 named Extension-linked groups, 69 NFA donor headings from the 1944–45 orphanage contribution ledger, and 7 chapter affiliations in the original 25th state convention program (1953, PDF scan 2). The 108 observations include repeated references, retrospective dates, provisional associations, and 31 unresolved localities; 77 have county associations across 43 counties. This is not a complete chartered-chapter census. The 1946 charter roster archive PDF returned an access error and has not been transcribed. The 1958 and 1964 convention programs identify officers and federations, not a complete chapter roster. Source scans remain linked rather than republished. CSV: data/NFA-Chapter-Year-Source-Index.csv.

## Visual identity
The atlas uses a black-and-gold palette inspired by the historic NFA colors. Quantitative chapter and archive maps use sequential gold; green, blue-gray, and other categorical hues continue to indicate distinct evidence types rather than decorative colors.

## County overlap map
The NFA page's `#overlap-map` section compares all 100 counties using the chapter-year-source index and the 59 county facets of NC State's Extension subject index. With provisional donor-ledger OCR included, 43 counties have named chapter-source observations, 37 overlap the Extension facets (86% of NFA counties), 6 have chapter evidence only, 22 have Extension facet records only, and 35 have neither in these datasets. Excluding the OCR leaves 17 NFA counties, 13 overlapping Extension. The same-year layer uses report periods plus the three inspected Extension event reports assigned to their report county, not undated location facets. Separate program and named-group views distinguish explicit NFA participation from the four-county 1952 combined NFA/4-H participation record; no individual 1952 chapter is inferred. County selection displays linked sources. These are archival intersections, not an operational census or an assertion of institutional cooperation.

### Black dairy shows

The standalone `dairy-shows.html` page (linked from the main and NFA–Extension navigation) includes a year-filterable show-town map, an event register and unresolved catalog leads. Previously shared `nfa-extension.html#dairy-shows` links redirect to the new page while retaining query-string filters. The mapped register contains 41 show observations in 22 approximate host towns (39 directly documented in inspected reports, one photo catalog record, and one program catalog record). The sources include three especially informative R. L. Wynn statewide dairy-extension report tables: 1947 (scan 6, covering 1945, 1946 and 1947), 1951 (scan 17), and 1953 (scan 19). Table totals reconcile for the seven 1947 regional shows (359 cattle, 201 4-H, 158 NFA), twelve 1951 district shows (647 cattle, 307 4-H, 340 NFA), and thirteen 1953 multi-county shows (680 cattle, 370 4-H, 310 NFA). The 1952 Rich Square show venue was corrected to Benthall Stockyard; the accompanying educational meeting was at W. S. Creecy High School. The source register preserves original collection item URLs and scan locators; unresolved catalog entries are not assigned event locations. Host markers are approximate town centers, never exact grounds. Participants and animal entry counts are distinct; neither indicates chapter counts, and no chapter affiliation is inferred from county association. Nine NC A&T leads remain unmapped (catalog descriptions only). See `data/Black-Dairy-Show-Register.csv`, `data/Black-Dairy-Show-Unlocated-Leads.csv` and `dairy-data.js`.
