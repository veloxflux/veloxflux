"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/i18n";

const LANG_COOKIE = "veloxflux_lang";

export function LangSwitcher({
  lang,
  onChangeOverride,
}: {
  lang: Lang;
  /** For standalone client pages (like /login) that aren't re-rendered by
   *  router.refresh() since they have no server-fetched data of their own —
   *  updates local state directly instead. */
  onChangeOverride?: (lang: Lang) => void;
}) {
  const router = useRouter();

  function setLang(next: Lang) {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    if (onChangeOverride) {
      onChangeOverride(next);
    } else {
      router.refresh();
    }
  }

  return (
    <div className="flex border border-line rounded-stamp overflow-hidden text-xs font-mono font-semibold">
      <button
        type="button"
        onClick={() => setLang("mk")}
        aria-pressed={lang === "mk"}
        className={`px-2 py-1 transition-colors ${
          lang === "mk" ? "bg-ink text-paper" : "text-inkdim hover:bg-paperdim"
        }`}
      >
        МК
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`px-2 py-1 transition-colors ${
          lang === "en" ? "bg-ink text-paper" : "text-inkdim hover:bg-paperdim"
        }`}
      >
        EN
      </button>
    </div>
  );
}
