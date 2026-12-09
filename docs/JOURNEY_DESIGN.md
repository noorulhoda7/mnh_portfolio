# Roots to Horizons design

The journey is a thematic reading experience with six chapters. Only the supplied education and internship periods carry dates. A dark blue opening, restrained champagne markers and a ruled vertical timeline continue the Phase 2 visual system. About uses an asymmetric portrait layout, Philosophy pairs an editorial statement with a principles ledger, Impact uses a commitments layout, and Beyond the Work presents interests in a portrait-led editorial list.

| Chapter                      | Anchor                    | Editorial purpose                                                        |
| ---------------------------- | ------------------------- | ------------------------------------------------------------------------ |
| The Beginning                | `#the-beginning`          | Establish Saharsa as the owner’s home                                    |
| The Engineering Journey      | `#engineering`            | Record the formal education and its context                              |
| Discovering Entrepreneurship | `#entrepreneurship`       | Explain the role of Shark Tank and curiosity about business              |
| From Learning to Building    | `#learning-to-building`   | Connect the PetBasket internship with independent and collaborative work |
| Building Vekrion Technology  | `#vekrion-technology`     | Explain the venture’s purpose and the challenges of building trust       |
| Vision Without Borders       | `#vision-without-borders` | Describe international and social ambitions as future goals              |

All chapters and anchor links render in the initial document. Native hash navigation supports direct links, keyboard focus on the target, and browser history. The chapter index is sticky at wider viewports and flows above the chapters on smaller screens. A small client component highlights the current chapter while reading. It uses native scroll events and a scheduled frame, and neither moves the viewport nor changes the URL. The journey remains readable with JavaScript disabled. Link-arrow motion follows the reduced-motion preference.

The dedicated identity route group sits outside the generic public loading boundary. Pages render typed records and use the existing metadata helper, canonical configuration, staging indexing policy and sitemap registry. Approved portrait variants serve as local static assets. The original homepage links and shared footer About link provide entry points, with new reading links between the identity pages. Beyond the Work also appears in the existing grouped navigation.
