# Design system

The theme pairs editorial typography with precise rules, technical labels and restrained geometry. The homepage uses local owner portraits, a custom MNH mark and an Obsidian or Porcelain editorial canvas. See [Homepage design](HOMEPAGE_DESIGN.md) for the Phase 2 composition.

## Tokens

| Role       | Implementation                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| Palette    | Obsidian, Electric Blue, Champagne, Porcelain and Slate brand tokens with adjusted semantic accents per theme     |
| Typography | Space Grotesk for headings, Inter for body, Playfair Display for editorial passages and JetBrains Mono for labels |
| Scale      | Fluid headings and gutters, a spacing scale, a 90rem content width and Tailwind breakpoints                       |
| States     | Separate foreground, surface, muted, border, control border, focus, success and danger tokens                     |
| Layering   | Menu and skip-link layers, native dialog top layer, and a shared shadow and radius                                |
| Motion     | Short CSS transitions with a reduced-motion override and an opt-in Motion wrapper                                 |

Fontsource packages supply local Latin variable font faces with fallback stacks. The root script restores the explicit theme before rendering. CSS follows the system preference when no explicit override exists. The selector syncs across tabs and handles unavailable storage.

## Components

- Primitives cover buttons, action links, safe external links, semantic headings, containers, fields, input, textarea, select, cards, status, divider, skeleton, loading, empty, error and image frames.
- The public shell provides brand navigation, responsive disclosure, a theme selector and a skip link. Links show the current route.
- Native modal dialogs and drawers manage focus and Escape. Tabs use a roving tab stop with arrows, Home and End. Tooltip dismissal works with Escape.
- Interactive and motion wrappers are opt-in. Import only the components a route uses. Images require meaningful alternative text and responsive sizes when supplied.

Manual keyboard and assistive technology review remains part of release QA. Automated checks do not measure Lighthouse or Core Web Vitals.
