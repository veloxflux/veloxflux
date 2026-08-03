"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/logo";
import { LangSwitcher } from "@/components/ui/lang-switcher";
import { dict, isLang, DEFAULT_LANG, type Lang } from "@/lib/i18n";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function readLangCookie(): Lang {
  if (typeof document === "undefined") return DEFAULT_LANG;
  const match = document.cookie.match(/(?:^|; )veloxflux_lang=([^;]*)/);
  const value = match ? decodeURIComponent(match[1]) : undefined;
  return isLang(value) ? value : DEFAULT_LANG;
}

function LoginForm() {
  const searchParams = useSearchParams();
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLang(readLangCookie());
  }, []);

  useEffect(() => {
    const callbackError = searchParams.get("error");
    if (callbackError) setError(callbackError);
  }, [searchParams]);

  const t = dict[lang].login;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
    setLoading(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-6">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6">
          <LangSwitcher lang={lang} onChangeOverride={setLang} />
        </div>
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 mb-3">
            <Logo size={32} />
            <span className="font-display font-bold text-xl tracking-tight text-ink">
              VeloxFlux
            </span>
          </div>
          <p className="text-sm text-inkdim">
            {t.tagline}
          </p>
        </div>

        <div className="bg-white border border-line rounded-stamp p-8">
          {sent ? (
            <div className="text-center">
              <div className="stamp text-teal mb-4">{t.linkSent}</div>
              <p className="text-sm text-inkdim">
                {t.checkEmail(email)}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wide text-inkdim mb-1.5">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="w-full border border-line rounded-stamp px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold bg-paper"
                />
              </div>
              {error && <p className="text-xs text-brick">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-ink text-paper rounded-stamp py-2.5 text-sm font-medium hover:bg-ink/90 transition-colors disabled:opacity-50"
              >
                {loading ? t.sending : t.sendLink}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
