# Project Universe design

The project index combines a four-category map with a complete conventional directory. MNH sits at the centre of the map. The spokes connect the identity to editorial categories. Each project belongs to one category, and those assignments express how the work is presented.

- Native radio inputs filter the visible groups through CSS. The inputs use the browser’s keyboard behaviour and retain a visible focus ring.
- Native disclosures reveal summaries, the owner’s role, the current status, case-study links and verified public links. The details group keeps one preview open at a time.
- The full ten-project directory remains visible below the Universe and is directly reachable from a skip link. Category filtering leaves the directory intact.
- The map, controls, project data and disclosures render as server HTML. The interaction adds no client JavaScript. CSS uses `:has()`; a browser without that selector shows all preview groups and still supports the directory and native disclosures.

The diagram uses decorative SVG and the existing mark. Dark and light themes share the deep-blue map surface, with a contrasting blue focus outline. On small screens the map stacks above the previews. The original homepage, typographic covers and alternating Selected Work rows remain in place. Case-study and venture covers use the same approved colour values for the selected projects. The new pages use text, CSS and the existing design tokens.

The public catalog is local and safe to render into a static site. A future CMS should migrate role, verification state, status, categorisation, safe public links and approved copy as distinct fields. Owner follow-ups should stay in a private workflow. Related links reflect shared categories only.
