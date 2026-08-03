"use client";

import { useEffect, useState } from "react";
import { dict, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";
import { Logo } from "@/components/ui/logo";

function readLangCookie(): Lang {
  if (typeof document === "undefined") return DEFAULT_LANG;
  const match = document.cookie.match(/(?:^|; )veloxflux_lang=([^;]*)/);
  const value = match ? decodeURIComponent(match[1]) : undefined;
  return isLang(value) ? value : DEFAULT_LANG;
}

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    setLang(readLangCookie());
    console.error("VeloxFlux root error:", error);
  }, [error]);

  const t = dict[lang].error;

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-6">
      <div className="max-w-sm text-center">
        <div className="inline-flex items-center gap-2 mb-3">
          <Logo size={28} />
          <span className="font-display font-bold text-xl tracking-tight text-ink">VeloxFlux</span>
        </div>
        <div className="stamp text-brick mb-4 inline-flex">{t.title}</div>
        <p className="text-sm text-inkdim mb-6">{t.rootBody}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="bg-ink text-paper rounded-stamp px-4 py-2 text-sm font-medium hover:bg-ink/90 transition-colors"
          >
            {t.tryAgain}
          </button>
          <a
            href="/login"
            className="border border-line rounded-stamp px-4 py-2 text-sm font-medium text-inkdim hover:bg-paperdim transition-colors"
          >
            {t.goToLogin}
          </a>
        </div>
      </div>
    </div>
  );
}
