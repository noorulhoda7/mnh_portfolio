# Media asset requirements

## Used in Phase 2

| Placement              | Local source                                           | Delivery                                   |
| ---------------------- | ------------------------------------------------------ | ------------------------------------------ |
| Hero portrait          | `public/images/personal/professional-portrait.jpg.png` | Widths 360, 480, 640, 768 and 1120 in WebP |
| Beyond the Work        | `public/images/personal/casual-portrait.jpg.png`       | Widths 480 and 768 in WebP                 |
| Unused local alternate | `public/images/personal/casual-portrait.jpg (2).png`   | Preserved as supplied                      |

The displayed files are local solo portraits. The compressed variants retain the original color and are cropped by CSS within fixed frames. Meaningful alternative text describes each scene. Both placements can render a monogram without requesting missing files. Next.js checks the complete variant set at startup and build time. Rebuild after adding or replacing assets.

## Pending media

- `mountain-travel.jpg` or an approved solo travel photo for the detailed personal journey.
- `friends-mountain.jpg` and `friends-cafe.jpg` only after confirming permission from recognizable people. Group photos do not appear on the homepage.
- Approved screenshots for JanVritt, PetBasket, Vekrion Technology, Sajdah and Angel Home Salon. The homepage uses typographic project covers.
- Approved public résumé and verified supporting imagery for future recruiter and case-study work.

Use descriptive filenames and record the photograph’s intended placement, alt text, rights and subject permission. For replacement portraits, use a vertical source at least 1120 px wide when available, and leave room above and around the face for crop variants. Review all source files in the web-accessible public directory when approving the eventual deployment. The original files were preserved as supplied.
