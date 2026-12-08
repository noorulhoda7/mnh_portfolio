import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Portrait } from "../../src/features/home/portrait";

it("uses an intentional monogram when the portrait is unavailable", () => {
  const html = renderToStaticMarkup(
    <Portrait kind="professional" available={false} />,
  );
  expect(html).toContain('class="portrait-fallback" aria-hidden="true"');
  expect(html).not.toContain("<img");
});

it("provides responsive portrait sources and a meaningful alternative", () => {
  const html = renderToStaticMarkup(<Portrait kind="professional" available />);
  expect(html).toContain('alt="Mohammad Noorul Hoda in a navy suit outdoors"');
  expect(html).toContain("professional-768.webp 768w");
  expect(html).toContain('fetchPriority="high"');
});
