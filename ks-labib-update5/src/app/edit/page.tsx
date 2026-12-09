import type { Metadata } from 'next';
import { getEdit, getVideos, parseVideo, waLink } from '@/lib/edit';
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
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path fill="currentColor" d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a12 12 0 0 0 5.6 1.4h.1c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.5-8.3zM12 21.7c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.1C2.1 6.5 6.5 2.1 12 2.1c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8zm5.4-7.3c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3z" />
  </svg>
);

const ICON: Record<string, string> = { premiere: 'Pr', 'after effects': 'Ae', photoshop: 'Ps', audition: 'Au', capcut: 'Cc', davinci: 'Dr', illustrator: 'Ai', 'final cut': 'Fc', canva: 'Ca', 'media encoder': 'Me' };
const COLOR: Record<string, string> = { premiere: '#9999ff', 'after effects': '#9999ff', photoshop: '#31a8ff', audition: '#00e4bb', capcut: '#f0f0f0', davinci: '#ff9f43', illustrator: '#ff9a00', 'final cut': '#c084fc', canva: '#00c4cc', 'media encoder': '#9999ff' };
function toolKey(name: string) { const n = (name || '').toLowerCase(); return Object.keys(ICON).find((k) => n.includes(k)); }
function toolIcon(name: string) {
  const k = toolKey(name);
  if (k) return ICON[k];
  const caps = (name || '').match(/[A-Z]/g);
  return caps && caps.length > 1 ? caps[0] + caps[1].toLowerCase() : (name || '?').slice(0, 2);
}

function Stars({ n }: { n: number }) {
  const r = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
  return <span className="ed-stars" role="img" aria-label={`${r} out of 5 stars`}>{'★'.repeat(r)}<i>{'★'.repeat(5 - r)}</i></span>;
}

export default async function EditPage() {
  const [e, videos] = await Promise.all([getEdit(), getVideos()]);
  const wa = waLink(e);
  const cards: Card[] = videos.map((v) => {
    const m = parseVideo(v.url);
    return { id: v.id, title: v.title, kind: v.kind, tag: v.tag || '', client: v.client || '', thumb: v.thumb || m.thumb, type: m.type, src: m.src, url: v.url };
  });
  const heroThumb = e.hero.photo || '';
  const initials = String(e.hero.photo_caption || e.brand || 'KS').split(/\s+/).map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
  const rev = (e.reviews.items || []).filter((r: any) => r && (r.quote || r.name));
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: e.brand, jobTitle: 'Video Editor' };

  return (
    <div className="ed">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <div id="ed-prog" aria-hidden="true" />

      <header className="ed-top" id="ed-top">
        <div className="ed-wrap ed-top-in">
          <a className="ed-brand" href="#top" aria-label={e.brand}><span className="ed-mark">{initials}</span><span>{e.brand}</span></a>
          <div className="ed-links" role="navigation" aria-label="Sections">
            <a href="#work">Work</a><a href="#skills">Skills</a><a href="#tools">Tools</a><a href="#reviews">Reviews</a>
          </div>
          <a className="ed-btn pri sm" href={wa} target="_blank" rel="noreferrer">{WA}<span>WhatsApp</span></a>
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="ed-hero">
          <div className="ed-wrap ed-hero-in">
            <div className="ed-hero-copy">
              <div className="ed-eyebrow"><i />{e.hero.eyebrow}</div>
              <h1>{e.hero.title}</h1>
              <p className="ed-lead">{e.hero.sub}</p>
              <div className="ed-cta-row">
                <a className="ed-btn pri" href={wa} target="_blank" rel="noreferrer">{WA}<span>{e.hero.cta1}</span></a>
                <a className="ed-btn ghost" href="#work">{e.hero.cta2}</a>
              </div>
              <div className="ed-stats">
                {(e.stats || []).map((s: any, i: number) => <div key={i}><b>{s.n}</b><span>{s.l}</span></div>)}
              </div>
            </div>

            <div className="ed-hero-vis" aria-hidden="true">
              <div className="ed-win">
                <div className="ed-win-bar"><i /><i /><i /><span>{e.hero.photo_caption} — sequence 01</span></div>
                <div className="ed-win-prev">
                  {heroThumb ? <img src={heroThumb} alt="" /> : <span className="ed-win-ph">{initials}</span>}
                  <span className="ed-win-shade" />
                  <span className="ed-rec"><i />REC</span>
                  <span className="ed-tc">00:00:12:08</span>
                  <div className="ed-win-who"><b>{e.hero.photo_caption}</b><span>{e.hero.photo_sub}</span></div>
                </div>
                <div className="ed-tl">
                  <div className="ed-tl-row v"><s style={{ left: '2%', width: '24%' }} /><s style={{ left: '28%', width: '18%' }} /><s style={{ left: '48%', width: '30%' }} /><s style={{ left: '80%', width: '16%' }} /></div>
                  <div className="ed-tl-row t"><s style={{ left: '8%', width: '14%' }} /><s style={{ left: '40%', width: '22%' }} /><s style={{ left: '70%', width: '12%' }} /></div>
                  <div className="ed-tl-row a"><s style={{ left: '0%', width: '46%' }} /><s style={{ left: '48%', width: '50%' }} /></div>
                  <div className="ed-playhead" />
                </div>
              </div>
              <div className="ed-float f1"><b>Premiere Pro</b><span>+ CapCut</span></div>
              <div className="ed-float f2"><b>SFX</b><span>sound design</span></div>
            </div>
          </div>
        </section>

        {/* WORK */}
        <section className="ed-sec" id="work">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.work.eyebrow}</div><h2>{e.work.title}</h2><p>{e.work.sub}</p></div>
            <EditClient cards={cards} empty={e.work.empty} />
          </div>
        </section>

        {/* SKILLS */}
        <section className="ed-sec alt" id="skills">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.skills.eyebrow}</div><h2>{e.skills.title}</h2></div>
            <div className="ed-cards3">
              {(e.skills.items || []).map((s: any, i: number) => (
                <div className="ed-card ed-rv" key={i} style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
                  <span className="ed-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.title}</h3><p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TOOLS */}
        <section className="ed-sec" id="tools">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.tools.eyebrow}</div><h2>{e.tools.title}</h2></div>
            <div className="ed-tools">
              {(e.tools.items || []).map((t: any, i: number) => {
                const k = toolKey(t.name);
                return (
                  <div className="ed-tool ed-rv" key={i} style={{ transitionDelay: `${(i % 5) * 60}ms` }}>
                    <span className="ed-tool-ic" style={{ color: k ? COLOR[k] : undefined, borderColor: k ? COLOR[k] + '55' : undefined }}>{toolIcon(t.name)}</span>
                    <div><b>{t.name}</b><span>{t.note}</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section className="ed-sec alt" id="process">
          <div className="ed-wrap">
            <div className="ed-head ed-rv"><div className="ed-kicker">{e.process.eyebrow}</div><h2>{e.process.title}</h2></div>
            <div className="ed-steps">
              {(e.process.steps || []).map((s: any, i: number) => (
                <div className="ed-step ed-rv" key={i} style={{ transitionDelay: `${i * 70}ms` }}>
                  <span>{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* REVIEWS */}
        {rev.length > 0 && (
          <section className="ed-sec" id="reviews">
            <div className="ed-wrap">
              <div className="ed-head ed-rv"><div className="ed-kicker">{e.reviews.eyebrow}</div><h2>{e.reviews.title}</h2></div>
              <div className="ed-cards3">
                {rev.map((r: any, i: number) => (
                  <figure className="ed-rev ed-rv" key={i} style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
                    <Stars n={r.rating} />
                    <blockquote>“{r.quote}”</blockquote>
                    <figcaption>
                      {r.photo ? <img src={r.photo} alt="" loading="lazy" /> : <span className="ed-av">{String(r.name || '?')[0]}</span>}
                      <div><b>{r.name}</b><span>{r.role}</span></div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="ed-sec" id="contact">
          <div className="ed-wrap">
            <div className="ed-cta ed-rv">
              <h2>{e.cta.title}</h2>
              <p>{e.cta.sub}</p>
              <a className="ed-btn pri lg" href={wa} target="_blank" rel="noreferrer">{WA}<span>{e.cta.button}</span></a>
              <div className="ed-num-line">{e.whatsapp_display}</div>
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
