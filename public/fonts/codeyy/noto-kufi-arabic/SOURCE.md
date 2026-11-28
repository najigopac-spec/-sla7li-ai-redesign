Source: templates/_codeyy-fonts/public/fonts/codeyy/noto-kufi-arabic/font.ttf when present; otherwise app/fonts/noto-kufi-arabic-700.woff2.
Existing library font weights, variation axes and shaping tables are retained.
WOFF2 decoded by wawoff2 2.0.1. Fontkit materializes each supported Unicode Arabic
presentation form, including positioned dots and ligatures, into a composite outline.
FontTools writes those outlines into cmap/glyf and retains the original GSUB/GPOS
tables for PDF and general OpenType consumers. ogFontData omits GSUB/fvar only from the
image renderer memory copy: ogTextLayout chooses shaped glyphs and Satori paints
the default outlines, without OpenType substitutions or variable-font instances.
Original library family names and OFL notice are retained.
Runtime consumes these local glyphs through lib/og-arabic.ts; no network fonts.
