Source: https://raw.githubusercontent.com/google/fonts/9710da1eacb3be272583c3224dcb70f9da6eadbb/ofl/baloobhaijaan2/BalooBhaijaan2%5Bwght%5D.ttf
(sha256 3e9f07fbc796c0ddcb3e6e0aa26f9c86741d9f5b7f5cb72f4ed3c06e55a19336; OFL.txt from the same directory).
scripts/library-fonts/share-card-forms.ts adds only cmap entries: each presentation form the share card
writes (initial, medial, final, lam-alef) points at the glyph the font's own shaping gives that letter in
that joining context. Every other table is the source's bytes; head differs only in checkSumAdjustment.
No outline, metric, name or licence change. Original family names and OFL notice are retained.
Runtime consumes these local glyphs through lib/og-arabic.ts; no network fonts.
