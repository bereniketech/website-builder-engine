// ─── I18n Config Type ─────────────────────────────────────────────────────────

export interface I18nConfig {
  /** BCP 47 locale tag: "en-US", "ar-SA", "hi-IN", "zh-CN" */
  locale: string;
  /** ISO 639-1 language code: "en", "ar", "hi", "zh" */
  language: string;
  /** Text flow direction */
  direction: 'ltr' | 'rtl';
  /** OGP/Schema.org locale format: "en_US", "ar_SA" */
  ogLocale: string;
  /** Google Fonts family name for non-Latin scripts (injected as a font fallback) */
  scriptFont?: string;
  /** URL-encoded font param for Google Fonts API: "Noto+Sans+Arabic:wght@400;700" */
  scriptFontParam?: string;
}

// ─── Locale Registry ──────────────────────────────────────────────────────────

const LOCALE_DATA: Record<string, I18nConfig> = {
  // English variants
  'en':    { locale: 'en-US', language: 'en', direction: 'ltr', ogLocale: 'en_US' },
  'en-US': { locale: 'en-US', language: 'en', direction: 'ltr', ogLocale: 'en_US' },
  'en-GB': { locale: 'en-GB', language: 'en', direction: 'ltr', ogLocale: 'en_GB' },
  'en-IN': { locale: 'en-IN', language: 'en', direction: 'ltr', ogLocale: 'en_IN' },
  'en-AU': { locale: 'en-AU', language: 'en', direction: 'ltr', ogLocale: 'en_AU' },
  'en-CA': { locale: 'en-CA', language: 'en', direction: 'ltr', ogLocale: 'en_CA' },

  // Arabic — RTL
  'ar':    { locale: 'ar-SA', language: 'ar', direction: 'rtl', ogLocale: 'ar_SA', scriptFont: 'Noto Sans Arabic', scriptFontParam: 'Noto+Sans+Arabic:wght@400;700' },
  'ar-SA': { locale: 'ar-SA', language: 'ar', direction: 'rtl', ogLocale: 'ar_SA', scriptFont: 'Noto Sans Arabic', scriptFontParam: 'Noto+Sans+Arabic:wght@400;700' },
  'ar-AE': { locale: 'ar-AE', language: 'ar', direction: 'rtl', ogLocale: 'ar_AE', scriptFont: 'Noto Sans Arabic', scriptFontParam: 'Noto+Sans+Arabic:wght@400;700' },
  'ar-EG': { locale: 'ar-EG', language: 'ar', direction: 'rtl', ogLocale: 'ar_EG', scriptFont: 'Noto Sans Arabic', scriptFontParam: 'Noto+Sans+Arabic:wght@400;700' },

  // Hebrew — RTL
  'he':    { locale: 'he-IL', language: 'he', direction: 'rtl', ogLocale: 'he_IL', scriptFont: 'Heebo', scriptFontParam: 'Heebo:wght@400;700' },
  'he-IL': { locale: 'he-IL', language: 'he', direction: 'rtl', ogLocale: 'he_IL', scriptFont: 'Heebo', scriptFontParam: 'Heebo:wght@400;700' },

  // Urdu — RTL
  'ur':    { locale: 'ur-PK', language: 'ur', direction: 'rtl', ogLocale: 'ur_PK', scriptFont: 'Noto Nastaliq Urdu', scriptFontParam: 'Noto+Nastaliq+Urdu:wght@400;700' },
  'ur-PK': { locale: 'ur-PK', language: 'ur', direction: 'rtl', ogLocale: 'ur_PK', scriptFont: 'Noto Nastaliq Urdu', scriptFontParam: 'Noto+Nastaliq+Urdu:wght@400;700' },

  // Persian — RTL
  'fa':    { locale: 'fa-IR', language: 'fa', direction: 'rtl', ogLocale: 'fa_IR', scriptFont: 'Vazirmatn', scriptFontParam: 'Vazirmatn:wght@400;700' },
  'fa-IR': { locale: 'fa-IR', language: 'fa', direction: 'rtl', ogLocale: 'fa_IR', scriptFont: 'Vazirmatn', scriptFontParam: 'Vazirmatn:wght@400;700' },

  // Hindi / Devanagari — LTR
  'hi':    { locale: 'hi-IN', language: 'hi', direction: 'ltr', ogLocale: 'hi_IN', scriptFont: 'Noto Sans Devanagari', scriptFontParam: 'Noto+Sans+Devanagari:wght@400;700' },
  'hi-IN': { locale: 'hi-IN', language: 'hi', direction: 'ltr', ogLocale: 'hi_IN', scriptFont: 'Noto Sans Devanagari', scriptFontParam: 'Noto+Sans+Devanagari:wght@400;700' },

  // Chinese — LTR
  'zh':    { locale: 'zh-CN', language: 'zh', direction: 'ltr', ogLocale: 'zh_CN', scriptFont: 'Noto Sans SC', scriptFontParam: 'Noto+Sans+SC:wght@400;700' },
  'zh-CN': { locale: 'zh-CN', language: 'zh', direction: 'ltr', ogLocale: 'zh_CN', scriptFont: 'Noto Sans SC', scriptFontParam: 'Noto+Sans+SC:wght@400;700' },
  'zh-TW': { locale: 'zh-TW', language: 'zh', direction: 'ltr', ogLocale: 'zh_TW', scriptFont: 'Noto Sans TC', scriptFontParam: 'Noto+Sans+TC:wght@400;700' },
  'zh-HK': { locale: 'zh-HK', language: 'zh', direction: 'ltr', ogLocale: 'zh_HK', scriptFont: 'Noto Sans HK', scriptFontParam: 'Noto+Sans+HK:wght@400;700' },

  // Japanese — LTR
  'ja':    { locale: 'ja-JP', language: 'ja', direction: 'ltr', ogLocale: 'ja_JP', scriptFont: 'Noto Sans JP', scriptFontParam: 'Noto+Sans+JP:wght@400;700' },
  'ja-JP': { locale: 'ja-JP', language: 'ja', direction: 'ltr', ogLocale: 'ja_JP', scriptFont: 'Noto Sans JP', scriptFontParam: 'Noto+Sans+JP:wght@400;700' },

  // Korean — LTR
  'ko':    { locale: 'ko-KR', language: 'ko', direction: 'ltr', ogLocale: 'ko_KR', scriptFont: 'Noto Sans KR', scriptFontParam: 'Noto+Sans+KR:wght@400;700' },
  'ko-KR': { locale: 'ko-KR', language: 'ko', direction: 'ltr', ogLocale: 'ko_KR', scriptFont: 'Noto Sans KR', scriptFontParam: 'Noto+Sans+KR:wght@400;700' },

  // Thai — LTR
  'th':    { locale: 'th-TH', language: 'th', direction: 'ltr', ogLocale: 'th_TH', scriptFont: 'Noto Sans Thai', scriptFontParam: 'Noto+Sans+Thai:wght@400;700' },
  'th-TH': { locale: 'th-TH', language: 'th', direction: 'ltr', ogLocale: 'th_TH', scriptFont: 'Noto Sans Thai', scriptFontParam: 'Noto+Sans+Thai:wght@400;700' },

  // European LTR
  'es':    { locale: 'es-ES', language: 'es', direction: 'ltr', ogLocale: 'es_ES' },
  'es-ES': { locale: 'es-ES', language: 'es', direction: 'ltr', ogLocale: 'es_ES' },
  'es-MX': { locale: 'es-MX', language: 'es', direction: 'ltr', ogLocale: 'es_MX' },
  'es-AR': { locale: 'es-AR', language: 'es', direction: 'ltr', ogLocale: 'es_AR' },
  'fr':    { locale: 'fr-FR', language: 'fr', direction: 'ltr', ogLocale: 'fr_FR' },
  'fr-FR': { locale: 'fr-FR', language: 'fr', direction: 'ltr', ogLocale: 'fr_FR' },
  'fr-CA': { locale: 'fr-CA', language: 'fr', direction: 'ltr', ogLocale: 'fr_CA' },
  'de':    { locale: 'de-DE', language: 'de', direction: 'ltr', ogLocale: 'de_DE' },
  'de-DE': { locale: 'de-DE', language: 'de', direction: 'ltr', ogLocale: 'de_DE' },
  'de-AT': { locale: 'de-AT', language: 'de', direction: 'ltr', ogLocale: 'de_AT' },
  'pt':    { locale: 'pt-BR', language: 'pt', direction: 'ltr', ogLocale: 'pt_BR' },
  'pt-BR': { locale: 'pt-BR', language: 'pt', direction: 'ltr', ogLocale: 'pt_BR' },
  'pt-PT': { locale: 'pt-PT', language: 'pt', direction: 'ltr', ogLocale: 'pt_PT' },
  'it':    { locale: 'it-IT', language: 'it', direction: 'ltr', ogLocale: 'it_IT' },
  'it-IT': { locale: 'it-IT', language: 'it', direction: 'ltr', ogLocale: 'it_IT' },
  'nl':    { locale: 'nl-NL', language: 'nl', direction: 'ltr', ogLocale: 'nl_NL' },
  'nl-NL': { locale: 'nl-NL', language: 'nl', direction: 'ltr', ogLocale: 'nl_NL' },
  'pl':    { locale: 'pl-PL', language: 'pl', direction: 'ltr', ogLocale: 'pl_PL' },
  'pl-PL': { locale: 'pl-PL', language: 'pl', direction: 'ltr', ogLocale: 'pl_PL' },
  'ru':    { locale: 'ru-RU', language: 'ru', direction: 'ltr', ogLocale: 'ru_RU' },
  'ru-RU': { locale: 'ru-RU', language: 'ru', direction: 'ltr', ogLocale: 'ru_RU' },
  'tr':    { locale: 'tr-TR', language: 'tr', direction: 'ltr', ogLocale: 'tr_TR' },
  'tr-TR': { locale: 'tr-TR', language: 'tr', direction: 'ltr', ogLocale: 'tr_TR' },
  'sv':    { locale: 'sv-SE', language: 'sv', direction: 'ltr', ogLocale: 'sv_SE' },
  'sv-SE': { locale: 'sv-SE', language: 'sv', direction: 'ltr', ogLocale: 'sv_SE' },

  // South / Southeast Asia
  'id':    { locale: 'id-ID', language: 'id', direction: 'ltr', ogLocale: 'id_ID' },
  'id-ID': { locale: 'id-ID', language: 'id', direction: 'ltr', ogLocale: 'id_ID' },
  'ms':    { locale: 'ms-MY', language: 'ms', direction: 'ltr', ogLocale: 'ms_MY' },
  'ms-MY': { locale: 'ms-MY', language: 'ms', direction: 'ltr', ogLocale: 'ms_MY' },
  'vi':    { locale: 'vi-VN', language: 'vi', direction: 'ltr', ogLocale: 'vi_VN' },
  'vi-VN': { locale: 'vi-VN', language: 'vi', direction: 'ltr', ogLocale: 'vi_VN' },
};

// ─── RTL CSS Reset ────────────────────────────────────────────────────────────

/** Minimal CSS injected into RTL sites as a safety-net layout reset. */
export const RTL_CSS = `
<style id="wbe-rtl">
html[dir="rtl"] body { direction: rtl; text-align: right; }
html[dir="rtl"] nav ul, html[dir="rtl"] nav ol { flex-direction: row-reverse; }
html[dir="rtl"] .grid, html[dir="rtl"] [class*="-grid"] { direction: rtl; }
html[dir="rtl"] input, html[dir="rtl"] textarea { text-align: right; direction: rtl; }
html[dir="rtl"] [class*="icon-left"] { margin-left: 0; margin-right: 0.5rem; }
html[dir="rtl"] [class*="icon-right"] { margin-right: 0; margin-left: 0.5rem; }
</style>`;

// ─── Public API ───────────────────────────────────────────────────────────────

/** English fallback — used when no locale is provided. */
export const DEFAULT_I18N: I18nConfig = LOCALE_DATA['en'];

/**
 * Resolve an I18nConfig from a locale string. Accepts BCP 47 tags with either
 * "-" or "_" separators (e.g. "en-US", "en_US"). Falls back to the base
 * language ("ar" from "ar-KW"), then to English if nothing matches.
 */
export function resolveI18nConfig(localeInput?: string): I18nConfig {
  if (!localeInput) return DEFAULT_I18N;
  // Normalize underscore variants (ar_SA → ar-SA)
  const normalized = localeInput.trim().replace('_', '-');
  if (LOCALE_DATA[normalized]) return LOCALE_DATA[normalized];
  // Try base language only
  const base = normalized.split('-')[0];
  return LOCALE_DATA[base] ?? DEFAULT_I18N;
}
