# Garment mockup bases

Drop one photo per garment type here, then add it to `MOCKUP_BASES` in
`src/components/product/garment-photo.tsx`. Any garment without a file keeps
the vector renderer, so the set can be filled in one garment at a time.

Expected filenames (any of these the studio can use):

    round-neck.png
    full-sleeve.png
    oversized.png
    polo.png

## What each photo must be

- **Flat-lay or ghost-mannequin, shot straight on.** No model — a person's
  pose changes where the chest is, and the logo placement anchors assume a
  flat garment.
- **White or very light grey.** The tint is a multiply, and multiply against
  white is the identity. A mid-grey base mutes every colourway towards mud.
- **Background removed** — transparent PNG or WebP. The alpha is also the
  mask that keeps the colour on the garment. This one is not optional: a JPEG
  (or a PNG whose background was painted white rather than deleted) has no
  alpha, so the tint lands on the whole panel and the backdrop darkens with
  it. It reads as the page dimming, not as a coloured shirt.
- **No logo, no print, no branding on the cloth.** Whatever is on the base
  appears under every customer's artwork on every colourway.
- **Square, garment centred, same framing across the set**, so switching
  product does not make the preview jump.

Do not use another brand's product photography here.
