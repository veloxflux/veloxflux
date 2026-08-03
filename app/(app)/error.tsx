"use client";

import { useEffect, useState } from "react";
import { dict, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";

function readLangCookie(): Lang {
  if (typeof document === "undefined") return DEFAULT_LANG;
  const match = document.cookie.match(/(?:^|; )veloxflux_lang=([^;]*)/);
  const value = match ? decodeURIComponent(match[1]) : undefined;
  return isLang(value) ? value : DEFAULT_LANG;
}

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    setLang(readLangCookie());
    // Log to the browser console at minimum so it's not silently lost.
    // Swap this for a real error-reporting service (e.g. Sentry) if you add one.
    console.error("VeloxFlux app error:", error);
  }, [error]);

  const t = dict[lang].error;

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <div className="stamp text-brick mb-4 inline-flex">{t.title}</div>
        <p className="text-sm text-inkdim mb-6">{t.appBody}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors"
          >
            {t.tryAgain}
          </button>
          <a
            href="/dashboard"
            className="border border-line rounded-stamp px-4 py-2 text-sm font-medium text-inkdim hover:bg-paperdim transition-colors"
          >
            {t.backToOverview}
          </a>
        </div>
      </div>
    </div>
  );
}
