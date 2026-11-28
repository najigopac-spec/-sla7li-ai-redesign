/**
 * تهيئةُ النصِّ العربيِّ لبطاقةِ المشاركة (`app/opengraph-image.tsx`) — نقيٌّ بلا اعتماديّات.
 *
 * مولّدُ الصورِ يقيسُ عرضَ الكلمةِ حرفًا حرفًا بأشكالِه المنفصلةِ ثمّ يرسمُها موصولةً (أضيق)،
 * فتتباعدُ الكلمات؛ ولا يعرفُ اتّجاهَ الفقرةِ فتقعُ النقطةُ قبلَ الكلمة. الحلُّ هنا: نوصلُ الحروفَ
 * مسبقًا (أشكالُ العرضِ العربيّةُ الموجودةُ في الخطِّ المضمَّن) ونرتّبُ كلَّ كلمةٍ ترتيبًا مرئيًّا،
 * فيتطابقُ القياسُ مع الرسم. التشكيلُ يُحذَفُ من البطاقةِ فقط (المولّدُ لا يضعُه فوقَ حرفِه).
 * النصُّ بلا حروفٍ عربيّةٍ يمرُّ كما هو.
 */

// الحرفُ ⇒ [رمزُ شكلِه المنفصل، عددُ أشكالِه]: 4 = يتّصلُ بالجهتين، 2 = يتّصلُ بما قبلَه فقط.
// الترتيبُ في أشكالِ العرض: منفصل، نهائيّ (+1)، ابتدائيّ (+2)، وسطيّ (+3).
// Share-card shaping (b88b4d6cc / 434a918ab) must remain transparent to the
// visitor-order proof: use Map lookups and indexed reads without reflective property keys.
const FORMS = new Map<string, readonly [number, 2 | 4]>(Object.entries({
  "\u0622": [0xfe81, 2], "\u0623": [0xfe83, 2], "\u0624": [0xfe85, 2], "\u0625": [0xfe87, 2],
  "\u0626": [0xfe89, 4], "\u0627": [0xfe8d, 2], "\u0628": [0xfe8f, 4], "\u0629": [0xfe93, 2],
  "\u062A": [0xfe95, 4], "\u062B": [0xfe99, 4], "\u062C": [0xfe9d, 4], "\u062D": [0xfea1, 4],
  "\u062E": [0xfea5, 4], "\u062F": [0xfea9, 2], "\u0630": [0xfeab, 2], "\u0631": [0xfead, 2],
  "\u0632": [0xfeaf, 2], "\u0633": [0xfeb1, 4], "\u0634": [0xfeb5, 4], "\u0635": [0xfeb9, 4],
  "\u0636": [0xfebd, 4], "\u0637": [0xfec1, 4], "\u0638": [0xfec5, 4], "\u0639": [0xfec9, 4],
  "\u063A": [0xfecd, 4], "\u0641": [0xfed1, 4], "\u0642": [0xfed5, 4], "\u0643": [0xfed9, 4],
  "\u0644": [0xfedd, 4], "\u0645": [0xfee1, 4], "\u0646": [0xfee5, 4], "\u0647": [0xfee9, 4],
  "\u0648": [0xfeed, 2], "\u0649": [0xfeef, 2], "\u064A": [0xfef1, 4],
  "\u0679": [0xfb66, 4], "\u067E": [0xfb56, 4], "\u0686": [0xfb7a, 4], "\u0688": [0xfb88, 2],
  "\u0691": [0xfb8c, 2], "\u0698": [0xfb8a, 2], "\u06A4": [0xfb6a, 4], "\u06A9": [0xfb8e, 4],
  "\u06AF": [0xfb92, 4], "\u06BA": [0xfb9e, 2], "\u06BE": [0xfbaa, 4], "\u06C1": [0xfba6, 4],
  "\u06CC": [0xfbfc, 4], "\u06D2": [0xfbae, 2],
} as Record<string, readonly [number, 2 | 4]>));
// لام + ألف ⇒ حرفٌ مركّبٌ واحد (منفصل؛ النهائيُّ +1).
const LAM_ALEF = new Map(Object.entries({ "\u0622": 0xfef5, "\u0623": 0xfef7, "\u0625": 0xfef9, "\u0627": 0xfefb }));
const LAM = "\u0644";
const TATWEEL = "\u0640";
const HAMZA = "\u0621";

const ARABIC_LETTER_RE = /[\u0620-\u064A\u066E-\u06D3\u06FA-\u06FF]/u;
const MARKS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u061C\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu;
// التنظيفُ والتطبيعُ داخلَ المقطعِ العربيّ فقط؛ روابطُ الرموزِ وعلاماتُ اللغاتِ الأخرى محفوظة.
const ARABIC_RUN_RE = /[\p{Script_Extensions=Arabic}\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]+/gu;
// ما يعكسُه المولّدُ بنفسِه (حروفٌ منفصلةٌ وترقيمٌ عربيّ): يبقى بترتيبِه المنطقيّ.
const ENGINE_RTL_RE = /[\u0600-\u065F\u066A-\u06D2\u06FA-\u06FF]/u;
const LTR_CHARS = "A-Za-z0-9\\u00C0-\\u024F\\u0660-\\u0669\\u06F0-\\u06F9";
// نحفظُ حروفَ اللغاتِ الأخرى وعلاماتِها والرموزَ المركّبةَ كوحدةٍ، مع الأرقامِ العربيّةِ أعلاه.
// الأقواسُ الزاويّةُ من ترقيمِ الاتجاه، لا من الرموزِ المحفوظة منفردةً.
const LTR_CHAR = `(?:[${LTR_CHARS}]|(?![<>]|\\p{Script_Extensions=Arabic})[\\p{L}\\p{M}\\p{N}\\p{S}\\p{Emoji}\\u200C\\u200D\\u{E0020}-\\u{E007F}])`;
// علاماتُ المقطع تبقى معه على الطرفين أيضًا: C++ و#News و+971 و-$25.
// الدرجةُ والأرقامُ والرموزُ العلويّةُ والسفليّةُ تبقى مع الوحدة: 25°C و250m² و10s⁻¹.
// رموزُ القياسِ والكسرِ والأسّ جزءٌ من المقطعِ أيضًا: 55" و10µm و1½kg و2^10.
const LTR_SYMBOLS = "+\\-_#@%/\\u066A\\p{Sc}\\u2212\\u2122\\u00AE\\u00B0\\u00B2\\u00B3\\u00B9\\u2070-\\u209F\\u0022\\u0027\\u2032-\\u2034\\u00B5\\u03BC\\u00BC-\\u00BE\\u2150-\\u215F\\^";
const LTR_PREFIX = `${LTR_SYMBOLS}.`;
// مقطعٌ يُقرأُ من اليسار: كلماتٌ لاتينيّةٌ/أرقامٌ وما بينها (المسافةُ ترِدُ داخلَ العبارةِ المدموجةِ فقط).
// النقطةُ بادئةٌ في .NET و.5؛ أمّا نقطةُ نهايةِ الجملةِ وفاصلتُها فتبقيان خارجَه.
// لا نعيدُ محاولةَ بادئةٍ من وسطِها، كي لا يتباطأ البحثُ في سلسلةِ علاماتٍ بلا حرفٍ أو رقم.
const LTR_RUN_RE = new RegExp(`(?<![${LTR_PREFIX}])[${LTR_PREFIX}]*${LTR_CHAR}(?:(?:${LTR_CHAR}|[${LTR_SYMBOLS} <>()\\[\\].,:\u066B\u066C=&?'\u2019~])*(?:${LTR_CHAR}|[${LTR_SYMBOLS}]))?`, "gu");
const LTR_CHAR_RE = new RegExp(LTR_CHAR, "u");
const LATIN_LETTER_RE = /[A-Za-z\u00C0-\u024F]/u;
const MIRROR = new Map(Object.entries({
  "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "<": ">", ">": "<", "\u00AB": "\u00BB", "\u00BB": "\u00AB",
}));

/** هل في النصِّ حرفٌ عربيّ؟ */
export function hasArabicLetters(text: string): boolean {
  return ARABIC_LETTER_RE.test(text);
}

function joinsNext(ch: string | undefined): boolean {
  return ch !== undefined && (ch === TATWEEL || FORMS.get(ch)?.[1] === 4);
}
function joinsPrevious(ch: string | undefined): boolean {
  return ch !== undefined && (ch === TATWEEL || FORMS.get(ch) !== undefined);
}

/** مقطعٌ عربيٌّ (بلا مسافات) ⇒ وحداتٌ مرئيّةٌ بترتيبِها المنطقيّ. */
function shapeUnits(segment: string): string[] {
  const chars = Array.from(segment);
  // حرفٌ عربيُّ الخطِّ خارجَ الجدول (لغاتٌ أخرى) ⇒ يُترَكُ وصلُ هذا المقطعِ للمولّدِ كما كان.
  const known = !chars.some((ch) => ARABIC_LETTER_RE.test(ch) && !FORMS.get(ch) && ch !== HAMZA && ch !== TATWEEL);
  const units: string[] = [];
  let run = "";
  const flush = () => {
    if (run) units.push(run);
    run = "";
  };
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars.at(i)!;
    const form = known ? FORMS.get(ch) : undefined;
    const fromPrevious = i > 0 && joinsNext(chars.at(i - 1)) && joinsPrevious(ch);
    if (known && ch === LAM && LAM_ALEF.get(chars.at(i + 1)!) !== undefined) {
      flush();
      units.push(String.fromCharCode(LAM_ALEF.get(chars.at(i + 1)!)! + (fromPrevious ? 1 : 0)));
      i += 1; // الألفُ لا تتّصلُ بما بعدَها، فالحرفُ المركّبُ كذلك.
      continue;
    }
    if (form) {
      const toNext = form[1] === 4 && joinsPrevious(chars.at(i + 1));
      const offset = fromPrevious ? (toNext ? 3 : 1) : toNext ? 2 : 0;
      if (offset === 0) {
        run += ch;
      } else {
        flush();
        units.push(String.fromCharCode(form[0] + offset));
      }
      continue;
    }
    if (ENGINE_RTL_RE.test(ch)) {
      run += ch;
      continue;
    }
    flush();
    units.push(MIRROR.get(ch) ?? ch);
  }
  flush();
  return units;
}

function opens(run: string, open: string, close: string): boolean {
  return run.split(open).length > run.split(close).length;
}

/**
 * كلمةٌ (أو عبارةٌ لاتينيّةٌ مدموجة) داخلَ نصٍّ عربيٍّ ⇒ نصُّها المرئيُّ الجاهزُ للرسمِ من اليسار:
 * الحروفُ العربيّةُ موصولةٌ، والأرقامُ واللاتينيُّ بترتيبِهما، والترقيمُ والأقواسُ في جهتِها الصحيحة.
 */
export function shapeArabicWord(word: string): string {
  const units: string[] = [];
  let last = 0;
  for (const match of word.matchAll(LTR_RUN_RE)) {
    let index = match.index ?? 0;
    if (index < last) continue;
    let run = match[0];
    // «(New) Books»: قوسٌ أُغلقَ داخلَ المقطعِ يأخذُ فاتحتَه المجاورةَ معه.
    // لا نضمُّ قوسًا يمتدُّ إلى العربيّةِ، مثل «(Newكتب)»؛ يبقى من ترتيبِها المرئيّ.
    while (index > last) {
      const opener = word.at(index - 1);
      if ((opener === "(" && opens(run, ")", "(")) || (opener === "[" && opens(run, "]", "[")) || (opener === "<" && opens(run, ">", "<"))) {
        run = opener + run;
        index -= 1;
      } else break;
    }
    // قوسٌ فُتحَ داخلَ العبارةِ اللاتينيّةِ يُغلَقُ معها: «Rock (Abu Dhabi)» مقطعٌ واحد.
    for (;;) {
      const closer = word.at(index + run.length);
      if ((closer === ")" && opens(run, "(", ")")) || (closer === "]" && opens(run, "[", "]")) || (closer === ">" && opens(run, "<", ">"))) run += closer;
      else break;
    }
    units.push(...shapeUnits(word.slice(last, index)), run);
    last = index + run.length;
  }
  units.push(...shapeUnits(word.slice(last)));
  return units.reverse().join("");
}

export interface OgTextLayout {
  /** هل احتاج النصُّ إلى تجهيزٍ عربيٍّ؟ تخطيطُ البطاقةِ الحاليّ يستعمل row-reverse للكلمات. */
  rtl: boolean;
  words: string[];
}

/**
 * نصُّ البطاقةِ ⇒ كلماتٌ جاهزةٌ للرسم. نصٌّ بلا عربيّةٍ ⇒ تقسيمُ البطاقةِ الأصليّ بلا تغيير.
 * العباراتُ اللاتينيّةُ المتتاليةُ داخلَ نصٍّ عربيٍّ تبقى عنصرًا واحدًا كي لا ينقلبَ ترتيبُ كلماتِها.
 */
export function ogTextLayout(text: string): OgTextLayout {
  if (!hasArabicLetters(text)) return { rtl: false, words: text.split(/\s+/) };
  const tokens = text.replace(ARABIC_RUN_RE, (run) =>
    hasArabicLetters(run) ? run.normalize("NFC").replace(MARKS_RE, "") : run,
  ).trim().split(/\s+/u).filter(token => Boolean(token));
  const isLatinWord = (token: string | undefined) =>
    token !== undefined && LATIN_LETTER_RE.test(token) && !hasArabicLetters(token);
  const phrases: string[] = [];
  let inLatinPhrase = false;
  tokens.forEach((token, index) => {
    // تكملةُ عبارةٍ لاتينيّة: كلمةٌ لاتينيّة، أو رقمٌ بعدَها، أو رمزٌ بين كلمتينِ لاتينيّتين.
    const continues = inLatinPhrase && !hasArabicLetters(token) &&
      (LTR_CHAR_RE.test(token) || isLatinWord(tokens.at(index + 1)));
    if (continues) phrases.push(`${phrases.pop()} ${token}`);
    else phrases.push(token);
    inLatinPhrase = continues || isLatinWord(token);
  });
  return { rtl: true, words: phrases.map(shapeArabicWord) };
}
/** ogTextLayout chooses presentation glyphs; Satori paints the font's default
 * outlines and does not implement OpenType substitution or variable instances.
 * Expose that face in memory while preserving the shared TTF for PDF/browser use. */
export function ogFontData(source: Uint8Array): ArrayBuffer {
  const bytes = Uint8Array.from(source);
  const view = new DataView(bytes.buffer);
  let count = view.getUint16(4);
  for (let table = count - 1; table >= 0; table--) {
    const entry = 12 + table * 16;
    const tag = view.getUint32(entry);
    if (tag !== 0x47535542 && tag !== 0x66766172) continue; // GSUB / fvar
    bytes.copyWithin(entry, entry + 16, 12 + count * 16);
    bytes.fill(0, 12 + (count - 1) * 16, 12 + count * 16);
    count--;
  }
  const selector = Math.floor(Math.log2(count));
  view.setUint16(4, count);
  view.setUint16(6, 16 * 2 ** selector);
  view.setUint16(8, selector);
  view.setUint16(10, count * 16 - 16 * 2 ** selector);
  // Offsets remain unchanged. Recompute the SFNT checksum after directory removal.
  for (let index = 0; index < count; index++) {
    const record = 12 + index * 16;
    if (view.getUint32(record) !== 0x68656164) continue; // head
    const adjustment = view.getUint32(record + 8) + 8;
    view.setUint32(adjustment, 0);
    let checksum = 0;
    for (let offset = 0; offset < bytes.length; offset += 4) {
      let word = 0;
      for (let byte = 0; byte < 4; byte++) word = (word << 8) | (bytes.at(offset + byte) ?? 0);
      checksum = (checksum + (word >>> 0)) >>> 0;
    }
    view.setUint32(adjustment, (0xb1b0afba - checksum) >>> 0);
    break;
  }
  return bytes.buffer;
}
