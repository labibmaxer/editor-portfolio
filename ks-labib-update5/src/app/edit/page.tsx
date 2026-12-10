import type { Metadata } from 'next';
import { getEdit, getVideos, parseVideo, waLink, categoryOf } from '@/lib/edit';
import EditClient, { type Card } from './EditClient';
import './edit.css';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const e = await getEdit();
  return {
    title: e.meta_title,
    description: e.meta_description,
    alternates: { canonical: '/edit' },
    openGraph: { type: 'website', title: e.meta_title, description: e.meta_description, images: e.hero.photo ? [e.hero.photo] : undefined },
    twitter: { card: 'summary_large_image', title: e.meta_title, description: e.meta_description },
  };
}

const WA = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a12 12 0 0 0 5.6 1.4h.1c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.3zM12 21.7c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.1C2.1 6.5 6.5 2.1 12 2.1c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8zm5.4-7.3c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3z" />
  </svg>
);

function Stars({ n }: { n: number }) {
  const r = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
  return <span className="ed-stars" role="img" aria-label={`${r} out of 5 stars`}>{'★'.repeat(r)}<i>{'★'.repeat(5 - r)}</i></span>;
}

export default async function EditPage() {
  const [e, videos] = await Promise.all([getEdit(), getVideos()]);
  const wa = waLink(e);
  const cards: Card[] = videos.map((v) => {
    const m = parseVideo(v.url);
    return { id: v.id, title: v.title, kind: v.kind, category: categoryOf(v), client: v.client || '', thumb: v.thumb || m.thumb, type: m.type, src: m.src, url: v.url, yt: !!m.yt };
  });
  const initials = String(e.hero.photo_caption || e.brand || 'KS').split(/\s+/).map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
  const rev = (e.reviews.items || []).filter((r: any) => r && (r.quote || r.name));
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: e.brand, jobTitle: 'Video Editor' };
  const nav: [string, string][] = [['#work', 'Work'], ['#services', 'Services'], ['#tools', 'Software'], ...(rev.length ? [['#clients', 'Clients'] as [string, string]] : []), ['#contact', 'Contact']];

  return (
    <div className="ed">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <div id="ed-prog" aria-hidden="true" />

      <header className="ed-top" id="ed-top">
        <div className="ed-wrap ed-top-in">
          <a className="ed-brand" href="#top">{e.brand}</a>
          <div className="ed-links" role="navigation" aria-label="Sections">{nav.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</div>
          <a className="ed-wa-link" href={wa} target="_blank" rel="noreferrer">{WA}<span>WhatsApp</span></a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="ed-hero">
          <div className="ed-wrap ed-hero-in">
            <div className="ed-hero-copy">
              <div className="ed-eyebrow"><i />{e.hero.eyebrow}</div>
              <h1>{e.hero.title}</h1>
              <div className="ed-hero-row">
                <p className="ed-lead">{e.hero.sub}</p>
                <div className="ed-cta-row">
                  <a className="ed-btn pri" href={wa} target="_blank" rel="noreferrer">{WA}<span>{e.hero.cta1}</span></a>
                  <a className="ed-btn ghost" href="#work">{e.hero.cta2}</a>
                </div>
              </div>
            </div>
            <figure className="ed-portrait">
              <div className={'ed-portrait-img' + (e.hero.photo ? '' : ' ph')}>
                {e.hero.photo ? <img src={e.hero.photo} alt={e.hero.photo_caption} /> : <span>{initials}</span>}
              </div>
              <figcaption><b>{e.hero.photo_caption}</b><span>{e.hero.photo_sub}</span></figcaption>
            </figure>
          </div>
          <div className="ed-wrap">
            <div className="ed-ruler" aria-hidden="true"><s className="ed-playhead" /></div>
            <div className="ed-stats">
              {(e.stats || []).map((s: any, i: number) => <div key={i}><b>{s.n}</b><span>{s.l}</span></div>)}
            </div>
          </div>
        </section>

        {/* WORK */}
        <section className="ed-sec" id="work">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.work.eyebrow}</div><h2>{e.work.title} <sup>({cards.length})</sup></h2>{e.work.sub ? <p>{e.work.sub}</p> : null}</div>
            <EditClient cards={cards} order={(e.work.categories || []).map(String)} empty={e.work.empty} />
          </div>
        </section>

        {/* SERVICES */}
        <section className="ed-sec" id="services">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.skills.eyebrow}</div><h2>{e.skills.title}</h2></div>
            <div className="ed-rows">
              {(e.skills.items || []).map((s: any, i: number) => (
                <div className="ed-row ed-rv" key={i}>
                  <span className="ed-row-n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SOFTWARE */}
        <section className="ed-sec" id="tools">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.tools.eyebrow}</div><h2>{e.tools.title}</h2></div>
            <div className="ed-tools">
              {(e.tools.items || []).map((t: any, i: number) => (
                <div className="ed-tool ed-rv" key={i}><b>{t.name}</b><span>{t.note}</span></div>
              ))}
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section className="ed-sec" id="process">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.process.eyebrow}</div><h2>{e.process.title}</h2></div>
            <div className="ed-steps">
              {(e.process.steps || []).map((s: any, i: number) => (
                <div className="ed-step ed-rv" key={i}><span>{String(i + 1).padStart(2, '0')}</span><h3>{s.t}</h3><p>{s.d}</p></div>
              ))}
            </div>
          </div>
        </section>

        {/* CLIENTS */}
        {rev.length > 0 && (
          <section className="ed-sec" id="clients">
            <div className="ed-wrap">
              <div className="ed-head ed-rv"><div className="ed-kicker">{e.reviews.eyebrow}</div><h2>{e.reviews.title}</h2></div>
              <div className="ed-quotes">
                {rev.map((r: any, i: number) => (
                  <figure className="ed-quote ed-rv" key={i}>
                    <Stars n={r.rating} />
                    <blockquote>“{r.quote}”</blockquote>
                    <figcaption>
                      {r.photo ? <img src={r.photo} alt="" loading="lazy" /> : null}
                      <b>{r.name}</b>{r.role ? <span>{r.role}</span> : null}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CONTACT */}
        <section className="ed-sec ed-end" id="contact">
          <div className="ed-wrap">
            <h2 className="ed-big ed-rv">{e.cta.title}</h2>
            <div className="ed-end-row ed-rv">
              <p>{e.cta.sub}</p>
              <div>
                <a className="ed-btn pri lg" href={wa} target="_blank" rel="noreferrer">{WA}<span>{e.cta.button}</span></a>
                <div className="ed-num-line">{e.whatsapp_display}</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="ed-foot">
        <div className="ed-wrap ed-foot-in">
          <span>© {new Date().getFullYear()} {e.brand} · {e.footer.note}</span>
          <a href="/">{e.footer.dev_link_label}</a>
        </div>
      </footer>

      <a className="ed-fab" href={wa} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">{WA}</a>
    </div>
  );
}
