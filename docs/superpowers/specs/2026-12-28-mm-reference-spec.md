# MM Reference Visual Spec (extracted from user-supplied "mmarreir logo no border.jpeg")

The judge compares our render against THIS spec (the reference file itself is not
in the repo). Score 1–10 on each dimension; a dimension below 9 needs a fix.

1. **Letterform / silhouette** — Two BOLD, SOLID italic M's (filled strokes, not
   outlines). Stems and diagonals ~5–6 cells wide. The V bottom reaches ~55% of
   letter height. Second M sits lower-right, overlapping the first by ~1 stem
   width. Tops lean right ~10–14° (italic shear). At a glance it reads instantly
   as "MM", not as a geometric diagram.
2. **Pixel density / texture** — Square pixels with small dark gaps (~12% of cell
   size), ~30–44 columns across the whole lockup, ~24–29 rows. Dense, LED-matrix
   feel. Round dots, sparse skeletons, or thin strokes fail this.
3. **Color / brightness** — Letter cores bright yellow-white (lightness 78–85%),
   majority mid-amber (~62%), edges darker orange (~45%). Sprinkled near-white
   hot pixels. Flat uniform amber fails.
4. **Glow** — Strong orange halo around the whole form (soft, diffuse, several
   cells wide at large sizes) plus a tighter inner glow. No halo = fail.
5. **Glitch trails** — Thin horizontal rows of dim orange pixels extending 2–7
   cells beyond letter left/right edges at ~8–12 heights; 1–2 rows shifted by
   1 cell; a few isolated floating pixels near edges. Clean edges with no
   trails fail.
6. **Background** — Near-black (#0d0a07 range) with faint horizontal scanlines.
   No bezel/frame inside the logo itself.

Pass bar: all six dimensions ≥ 9, and the judge cannot tell the render from a
photograph of the reference at a glance (silhouette first).
