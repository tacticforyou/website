# Consultation artwork

Exported from the TACTIC Figcraft document, page **03 / Project Request**.
The source design was inspected and exported without modification.

- `web.svg`: node 4294967593
- `brand.svg`: node 4294967621
- `ai.svg`: node 4294967605
- `contact.webp` is the embedded tower from the contact artwork (nodes 4294968204 and 4294968205). Both layouts share it with the landing page wordmarks.
- `watch-ring.svg` is the active users badge from Main Pages, node 19418.
- `success-art.webp`: native PNG export of node 4294968226, encoded as WebP
- The confirmation uses the shared `/images/landing/process-stars.webp` artwork.
- `success.svg`: node 4294968240
- `hover-wave.svg`: node 4294967674 (dialog hover curve, including its original shadow)
- `option-wave.svg`: node 4294967935 (option hover curve, including its original shadow)

Text elements were removed from the service/contact SVG exports and rendered
as accessible, localized HTML. Vector artwork and original embedded imagery
remain intact. Embedded PNGs are losslessly encoded as WebP to reduce transfer size. Progress, controls, form fields and selections use native HTML
and CSS rather than images of interactive controls.

Exact selected-form details from node 4294968116:

- `arrow-next.svg`: node 4294968136
- `arrow-back.svg`: node 4294968139
- `selection-check.svg`: node 4294968155

Only transparent export padding was trimmed from the SVG viewBoxes. Their original
paths, fills and strokes are preserved. The dialog's Persian numeral uses the
matching Peyda Medium face from the supplied design workstation, encoded as WOFF2
and loaded locally through Next.js. The existing site font faces are unchanged.
