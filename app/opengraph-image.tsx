import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { displayFontFamily } from "@/lib/fonts";
import { ogFontData, ogTextLayout } from "@/lib/og-arabic";
import { SITE_DESCRIPTION, SITE_NAME, SITE_THEME_COLOR } from "@/lib/site-meta";

/**
 * بطاقةُ المشاركةِ الافتراضيّة (og:image + twitter:image) — 1200×630، تُولَّدُ وقتَ الطلبِ من
 * هويّةِ الموقعِ في `lib/site-meta.ts`. Next يربطُها تلقائيًّا بكلِّ صفحةٍ (اتّفاقيّةُ الملفِّ)
 * ويحلُّ رابطَها ضدَّ metadataBase فتظهرُ في واتساب/تويتر بدلَ رابطٍ أعمى.
 * أعِدْ تصميمَها بحرّيّة (صورةُ بطلٍ مولَّدةٌ بدورِ "og"، أسماءٌ، تاريخٌ) — لكن أبقِ الأبعادَ
 * والخطَّ العربيَّ المضمَّنَ: satori لا يعرفُ العربيّةَ بلا ملفِّ خطٍّ، ولا bidi للفقرات فالكلماتُ
 * تُرصَفُ مفردةً داخلَ `row-reverse + wrap`.
 */
export const alt = SITE_NAME;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function RtlWords({ text, fontSize, color }: { text: string; fontSize: number; color: string }) {
  const layout = ogTextLayout(text);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: layout.rtl ? "row-reverse" : "row",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        columnGap: Math.round(fontSize * 0.3),
        rowGap: Math.round(fontSize * 0.2),
        maxWidth: 1000,
        fontSize,
        lineHeight: 1.3,
        color,
      }}
    >
      {layout.words.map((word, index) => (
        <span key={index}>{word}</span>
      ))}
    </div>
  );
}

async function arabicFont(): Promise<ArrayBuffer> {
  const buf = await readFile(path.join(process.cwd(), "public", "fonts", "codeyy", displayFontFamily, "font.ttf"));
  return ogFontData(buf);
}

export default async function OpenGraphImage() {
  const font = await arabicFont();
  const titleSize = SITE_NAME.length > 40 ? 56 : 72;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: SITE_THEME_COLOR,
          color: "#ffffff",
          fontFamily: displayFontFamily,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 28, alignItems: "flex-end" }}>
          <RtlWords text={SITE_NAME} fontSize={titleSize} color="#ffffff" />
          <RtlWords text={SITE_DESCRIPTION} fontSize={32} color="rgba(255,255,255,0.82)" />
        </div>
        <div style={{ display: "flex", width: 140, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.55)", alignSelf: "flex-end" }} />
      </div>
    ),
    { ...size, fonts: [{ name: displayFontFamily, data: font, weight: 700, style: "normal" }] },
  );
}
