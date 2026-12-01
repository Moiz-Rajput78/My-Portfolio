/**
 * Multilingual wall art / doormat text. Kept in one plain module so the layout can request exactly
 * these glyphs from Google Fonts (`&text=`), which keeps the font download to a few KB.
 */

export const HELLO: [string, string, string][] = [
  // [greeting, language name, font key]
  ["Hello", "English", "latin"],
  ["السلام علیکم", "اردو", "urdu"],
  ["مرحبا", "العربية", "arabic"],
  ["नमस्ते", "हिन्दी", "hindi"],
  ["你好", "中文", "sc"],
  ["こんにちは", "日本語", "jp"],
  ["안녕하세요", "한국어", "kr"],
  ["Hola", "Español", "latin"],
  ["Bonjour", "Français", "latin"],
  ["Hallo", "Deutsch", "latin"],
  ["Привет", "Русский", "latin"],
  ["Merhaba", "Türkçe", "latin"],
];

export const URDU_QUOTE = "محنت میں عظمت ہے";
export const ARABIC_PHRASE = "ما شاء الله";
export const JP_PROVERB = "七転び八起き";
export const CN_PHRASE = "加油";
export const WELCOME = { urdu: "خوش آمدید", en: "Welcome", cn: "欢迎" };

/** Font stacks (canvas `font` shorthand, without size). Fallbacks cover offline / blocked fonts. */
export const FONT: Record<string, string> = {
  latin: '700 {s}px "Noto Sans", "Segoe UI", system-ui, sans-serif',
  urdu: '700 {s}px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Noto Naskh Arabic", serif',
  arabic: '700 {s}px "Noto Naskh Arabic", "Amiri", "Traditional Arabic", serif',
  hindi: '700 {s}px "Noto Sans Devanagari", "Mangal", sans-serif',
  sc: '700 {s}px "Noto Sans SC", "Microsoft YaHei", sans-serif',
  jp: '700 {s}px "Noto Sans JP", "Yu Gothic", "Meiryo", sans-serif',
  kr: '700 {s}px "Noto Sans KR", "Malgun Gothic", sans-serif',
};
export const font = (key: string, size: number) => FONT[key].replace("{s}", String(size));

const ALL = [...HELLO.flatMap(([a, b]) => [a, b]), URDU_QUOTE, ARABIC_PHRASE, JP_PROVERB, CN_PHRASE, WELCOME.urdu, WELCOME.en, WELCOME.cn, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz ·"].join("");
export const LANG_TEXT = Array.from(new Set(Array.from(ALL))).join("");

export const FONT_FAMILIES = ["Noto Sans:wght@700", "Noto Nastaliq Urdu:wght@700", "Noto Naskh Arabic:wght@700", "Noto Sans Devanagari:wght@700", "Noto Sans SC:wght@700", "Noto Sans JP:wght@700", "Noto Sans KR:wght@700"];

/** Google Fonts CSS URL limited to the glyphs above. */
export const LANG_FONTS_URL = `https://fonts.googleapis.com/css2?${FONT_FAMILIES.map((f) => `family=${f.replace(/ /g, "+")}`).join("&")}&display=swap&text=${encodeURIComponent(LANG_TEXT)}`;

/** Families to await before the scene draws its canvas textures. */
export const FONT_LOADS: [string, string][] = [
  ['700 40px "Noto Sans"', "Hello Привет"],
  ['700 40px "Noto Nastaliq Urdu"', URDU_QUOTE + WELCOME.urdu + "السلام علیکم"],
  ['700 40px "Noto Naskh Arabic"', ARABIC_PHRASE + "مرحبا"],
  ['700 40px "Noto Sans Devanagari"', "नमस्ते हिन्दी"],
  ['700 40px "Noto Sans SC"', CN_PHRASE + "你好中文欢迎"],
  ['700 40px "Noto Sans JP"', JP_PROVERB + "こんにちは日本語"],
  ['700 40px "Noto Sans KR"', "안녕하세요한국어"],
];
