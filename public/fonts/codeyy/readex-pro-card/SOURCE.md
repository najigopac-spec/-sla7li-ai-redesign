Source: templates/_codeyy-fonts/public/fonts/codeyy/readex-pro/font.ttf (google/fonts 9710da1e, ofl/readexpro).
scripts/library-fonts/share-card-forms.ts adds only cmap entries: each presentation form the share card
writes (initial, medial, final, lam-alef) points at the glyph the font's own shaping gives that letter in
that joining context. Every other table is the source's bytes; head differs only in checkSumAdjustment.
No outline, metric, name or licence change. Original family names and OFL notice are retained.
Runtime consumes these local glyphs through lib/og-arabic.ts; no network fonts.
