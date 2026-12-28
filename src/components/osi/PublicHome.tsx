import { useEffect, useRef } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Trans, useTranslation } from "react-i18next";
import { resolveLanguage, setLanguageCookie } from "@/i18n/config";
import { FOOTER_DOCUMENTS, LEGAL_SLUGS } from "@/lib/legal";

/**
 * The public home page — what `/` shows to a visitor who is not signed in
 * (2026-12-01, the designer's prototype brought into the app).
 *
 * It renders WITHOUT the application chrome (AppShell steps aside) and its
 * styles live in `src/landing.css`, scoped under `.osi-landing`.
 *
 * Every link on this page stays inside OSI (owner, 2026-12-01: "get rid of
 * any link that redirect to external or another page that is not our osi").
 * The prototype had three kinds that did not: the "Essayer avec un exemple"
 * links into its fictional buyer space, the three government programme links
 * in the financing section, and a sign-up link to an absolute URL. The first
 * two are gone — the financing text stays, unlinked — and sign-up is our own
 * `/signup`.
 *
 * The request form that used to sit here is gone with the old landing: a
 * visitor creates an account first, then describes the need at `/demandes`.
 */

/** The rotating globe, purely decorative. Nothing is downloaded until it
 *  plays: the poster is the picture, and the film starts on its own only when
 *  the visitor has not asked for reduced motion or reduced data — they keep
 *  the still. There is no pause button (owner, 2026-12-01). */
function GlobeFilm() {
  const film = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData;
    if (!reduced.matches && !saveData) {
      video.src = "/landing/globe-rotation.mp4";
      // React does not serialise `muted` into server HTML; browsers refuse to
      // start an unmuted film without a gesture.
      video.muted = true;
      // A refused or failed start leaves the poster, which is fine.
      video.play().catch(() => {});
    }
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches && !video.paused) video.pause();
    };
    reduced.addEventListener("change", onChange);
    return () => reduced.removeEventListener("change", onChange);
  }, []);

  return (
    <figure className="hero-globe">
      <video
        ref={film}
        poster="/landing/globe-rotation-poster.jpg"
        width={720}
        height={720}
        muted
        playsInline
        loop
        preload="none"
        aria-hidden="true"
      />
    </figure>
  );
}

function Brand() {
  return (
    <>
      <span className="brand-word">OSI</span>
      <span className="brand-tail">Solutions</span>
    </>
  );
}

const STEPS = ["describe", "prepare", "sign"] as const;
const COST_LINES = ["goods", "freight", "duties", "inspection"] as const;
const PROGRAMMES = ["essor", "loan", "drawback"] as const;
const STORIES = ["manufacturer", "distributor", "sme"] as const;

export function PublicHome() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const current = resolveLanguage(i18n.language);
  const other = current === "fr" ? "en" : "fr";

  // Same mechanism as the top bar: write the cookie, then invalidate so the
  // tree re-renders with the other language's instance (src/i18n/config.ts).
  const toggleLangue = () => {
    setLanguageCookie(other);
    void router.invalidate();
  };

  return (
    <div className="osi-landing">
      <a className="skip" href="#main">
        {t("landing.skip")}
      </a>
      <header className="site-header">
        <div className="wrap site-nav">
          <Link to="/" className="brand" aria-label={t("landing.brandAria")}>
            <Brand />
          </Link>
          <nav aria-label={t("landing.nav.label")}>
            <Link to="/" hash="methode">
              {t("landing.nav.method")}
            </Link>
            <Link to="/" hash="reseau">
              {t("landing.nav.services")}
            </Link>
            <Link to="/" hash="financement">
              {t("landing.nav.funding")}
            </Link>
          </nav>
          <div className="site-actions">
            <button
              type="button"
              className="lang-toggle"
              onClick={toggleLangue}
              aria-label={t("topbar.switchLanguage")}
              lang={other}
            >
              {other}
            </button>
            <Link to="/login" className="button line">
              {t("landing.signIn")}
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero-stage" id="accueil">
          <div className="hero wrap">
            <div className="hero-copy">
              <p className="eyebrow">
                <span /> {t("landing.hero.eyebrow")}
              </p>
              <h1>
                <Trans i18nKey="landing.hero.title" components={{ br: <br />, em: <em /> }} />
              </h1>
              <p className="hero-description">
                <strong>{t("landing.hero.lead")}</strong> {t("landing.hero.text")}
              </p>
              <div className="hero-actions">
                <Link to="/signup" className="button primary">
                  {t("landing.hero.cta")}
                </Link>
              </div>
            </div>
            <GlobeFilm />
          </div>
        </section>

        <div className="home-content">
          <section id="methode" className="method wrap">
            <div className="method-intro">
              <h2>{t("landing.method.title")}</h2>
              <p>{t("landing.method.text")}</p>
            </div>
            <ol className="method-flow">
              {STEPS.map((step) => (
                <li key={step}>
                  <div>
                    <h3>{t(`landing.method.steps.${step}.title`)}</h3>
                    <p>{t(`landing.method.steps.${step}.text`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="reseau" className="network">
            <div className="wrap">
              <div className="editorial-heading">
                <h2>{t("landing.services.title")}</h2>
                <p>{t("landing.services.text")}</p>
              </div>
              <div className="service-articles">
                <article className="service-feature">
                  <img
                    src="/landing/cargo-ship.jpg"
                    alt={t("landing.services.transport.alt")}
                    width={940}
                    height={627}
                    loading="lazy"
                  />
                  <div>
                    <h3>{t("landing.services.transport.title")}</h3>
                    <p>{t("landing.services.transport.text")}</p>
                  </div>
                </article>
                <article className="service-brief">
                  <img
                    src="/landing/warehouse.jpg"
                    alt={t("landing.services.supplier.alt")}
                    width={940}
                    height={627}
                    loading="lazy"
                  />
                  <div>
                    <h3>{t("landing.services.supplier.title")}</h3>
                    <p>{t("landing.services.supplier.text")}</p>
                  </div>
                </article>
                <article className="service-brief">
                  <img
                    src="/landing/port.jpg"
                    alt={t("landing.services.compare.alt")}
                    width={1600}
                    height={1067}
                    loading="lazy"
                  />
                  <div>
                    <h3>{t("landing.services.compare.title")}</h3>
                    <p>{t("landing.services.compare.text")}</p>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section className="wrap case-study">
            <div>
              <h2>{t("landing.cost.title")}</h2>
              <p>{t("landing.cost.text")}</p>
            </div>
            <article className="cost-preview">
              <p className="eyebrow">{t("landing.cost.eyebrow")}</p>
              <dl>
                {COST_LINES.map((line) => (
                  <div key={line}>
                    <dt>{t(`landing.cost.${line}`)}</dt>
                    <dd>{t(`landing.cost.${line}Value`)}</dd>
                  </div>
                ))}
                <div className="cost-total">
                  <dt>{t("landing.cost.total")}</dt>
                  <dd>{t("landing.cost.totalValue")}</dd>
                </div>
              </dl>
              <p className="cost-note">{t("landing.cost.note")}</p>
            </article>
          </section>

          <section className="resource-section" id="financement">
            <div className="wrap">
              <div className="editorial-heading">
                <h2>{t("landing.funding.title")}</h2>
                <p>{t("landing.funding.text")}</p>
              </div>
              <div className="resource-list">
                {PROGRAMMES.map((programme) => (
                  <article key={programme}>
                    <p className="article-topic">{t(`landing.funding.${programme}.topic`)}</p>
                    <h3>{t(`landing.funding.${programme}.title`)}</h3>
                    <p>{t(`landing.funding.${programme}.text`)}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="wrap client-stories">
            <div className="editorial-heading">
              <h2>{t("landing.stories.title")}</h2>
              <p>{t("landing.stories.text")}</p>
            </div>
            <div className="story-layout">
              {STORIES.map((story, index) => (
                <article key={story} className={index === 0 ? "story-feature" : undefined}>
                  <p className="article-topic">{t(`landing.stories.${story}.topic`)}</p>
                  <h3>{t(`landing.stories.${story}.title`)}</h3>
                  <p>{t(`landing.stories.${story}.text`)}</p>
                  <blockquote>{t(`landing.stories.${story}.quote`)}</blockquote>
                </article>
              ))}
            </div>
          </section>

          <section className="wrap closing">
            <div>
              <h2>{t("landing.closing.title")}</h2>
              <p>{t("landing.closing.text")}</p>
            </div>
            <Link to="/signup" className="button primary">
              {t("landing.hero.cta")}
            </Link>
          </section>
        </div>
      </main>

      <footer className="wrap site-footer">
        <Link to="/" className="brand">
          <Brand />
        </Link>
        <span>{t("landing.footer.tagline")}</span>
        <nav className="legal-links" aria-label={t("legal.footerLabel")}>
          {FOOTER_DOCUMENTS.map((key) => (
            <Link key={key} to="/legal/$slug" params={{ slug: LEGAL_SLUGS[key] }}>
              {t(`legal.links.${key}`)}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
