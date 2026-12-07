import { Navbar } from "@/components/layout/Navbar";
import { PageShell } from "@/components/layout/PageShell";
import { Footer } from "@/components/layout/Footer";
import { privacidade } from "@/content/privacidade";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/seo";
import "../home.css";
import "./privacidade.css";

export const metadata = pageMetadata({
  title: privacidade.meta.title,
  description: privacidade.meta.description,
  path: site.privacyPath,
});

export default function PrivacidadePage() {
  const p = privacidade;
  return (
    <PageShell scope="obs">
      <Navbar links={p.nav} />
      <main id="main" className="obs-main legal">
        <div className="wrap">
          <article className="doc">
            <p className="kick">{p.kicker}</p>
            <h1>{p.title}</h1>
            <p className="upd">
              {p.updatedLabel}: <time>{p.updated}</time>
            </p>
            <p className="lead">{p.intro}</p>
            {p.sections.map((s) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
                <h2 id={`${s.id}-t`}>{s.title}</h2>
                {s.body.map((b, i) =>
                  "p" in b ? (
                    <p key={i}>{b.p}</p>
                  ) : "ul" in b ? (
                    <ul key={i}>
                      {b.ul.map((li) => (
                        <li key={li}>{li}</li>
                      ))}
                    </ul>
                  ) : (
                    <p key={i} className="lk">
                      {b.links.map((l) => (
                        <a key={l.href} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                          {l.label}
                        </a>
                      ))}
                    </p>
                  ),
                )}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
