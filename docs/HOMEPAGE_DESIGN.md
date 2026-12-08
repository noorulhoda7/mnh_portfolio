# Homepage design

## Composition

MNH — Beyond Conventional pairs oversized Space Grotesk typography and a Playfair Display accent with a restrained drafting grid, a framed portrait and a warm point in the custom monogram. The motif appears in the opening and in the journey timeline. Dark mode uses Obsidian and cooler accents. Light mode uses Porcelain, heavier ink and muted blue. Both use the same type families and spacing tokens.

- The hero leads with the owner’s name, signature statement, professional identity and short first-person introduction. In-page links lead to the identity and contact sections. Recruiter and profile links sit below the primary actions.
- The dimensions section uses a ruled editorial list. Selected work pairs factual project entries with authentic website captures in browser and device frames. Typographic covers serve projects without verified media.
- Roots to Horizons connects Saharsa, education and Vekrion Technology in a compact timeline. The venture gets a dedicated deep-blue chapter with its local business mission.
- Capabilities distinguish Flutter experience, the development toolkit and academic foundations. The interests section pairs the casual portrait with personal interests.
- Humanity and purpose use an editorial statement, values and inspirations. Three visitor pathways connect to recruiter information, contact and the journey. Direct email, WhatsApp, LinkedIn, GitHub and Vekrion links close the experience.

## Implementation

The App Router homepage renders its sections as server components. It sits outside the public route group's streaming loading boundary so the first document contains the homepage content for browsers with JavaScript disabled. Typed homepage entries consume the existing project catalog and owner data. The navigation and theme selector reuse the Phase 1 client interaction boundary. Navigation highlights active paths and uses a native disclosure for grouped links. Escape returns focus to the summary, focus leaving the panel closes it, and mobile users can reach each primary destination without a nested menu. Journal and other future areas identify their planned status.

Side-by-side chapters become a single column below 768 px. The full navigation appears at 992 px. Portrait frames reserve their aspect ratios, and direct anchors account for the sticky header. The motion treatment limits visual changes to an optional short portrait entrance and a link-arrow transition. Reduced-motion users receive static content.

Responsive WebP assets are served directly from the static asset directory. The hero advertises its image source sizes and raises fetch priority. The casual portrait is lazy-loaded. The homepage and shared shell disable route prefetch to reduce incidental RSC requests during initial loading. Local typefaces, CSS geometry and the server layout require no new runtime packages.

The homepage remains noindex. Metadata identifies the owner and describes the work, and Person structured data links only confirmed profiles.
