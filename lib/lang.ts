import { cookies } from "next/headers";
import { DEFAULT_LANG, isLang, type Lang } from "@/lib/i18n";

const LANG_COOKIE = "veloxflux_lang";

/** Reads the current language preference from cookies (Server Components only). */
export function getLang(): Lang {
  const value = cookies().get(LANG_COOKIE)?.value;
  return isLang(value) ? value : DEFAULT_LANG;
}

export { LANG_COOKIE };
