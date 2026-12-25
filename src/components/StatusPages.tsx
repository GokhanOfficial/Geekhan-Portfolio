import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useLang } from "@/lib/lang";
import { localizedPath } from "@/data/site";

export function NotFoundComponent() {
  const { lang } = useLang();
  const title =
    lang === "tr" ? "404 — Sayfa bulunamadı — geekhan" : "404 — Page not found — geekhan";
  return (
    <section className="wrap status-page">
      <title>{title}</title>
      <div>
        <h1>
          404<span>.</span>
        </h1>
        <p>
          {lang === "tr"
            ? "Aradığın sayfa burada değil."
            : "The page you’re looking for isn’t here."}
        </p>
        <Link to={localizedPath("home", lang)} className="pill">
          {lang === "tr" ? "Ana sayfaya dön" : "Back to home"}
        </Link>
      </div>
    </section>
  );
}

export function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const { lang } = useLang();
  return (
    <section className="wrap status-page">
      <div>
        <h2>{lang === "tr" ? "Sayfa yüklenemedi" : "Page failed to load"}</h2>
        <p>
          {lang === "tr"
            ? "Beklenmeyen bir hata oluştu. Tekrar deneyebilir ya da ana sayfaya dönebilirsin."
            : "Something went wrong. You can try again or head back home."}
        </p>
        <div className="status-actions">
          <button
            type="button"
            className="pill"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            {lang === "tr" ? "Tekrar dene" : "Try again"}
          </button>
          <Link to={localizedPath("home", lang)} className="under">
            {lang === "tr" ? "Ana sayfaya dön" : "Back to home"}
          </Link>
        </div>
      </div>
    </section>
  );
}
