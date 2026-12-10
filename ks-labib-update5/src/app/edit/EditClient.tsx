'use client';
import { useEffect, useRef, useState } from 'react';

export interface Card {
  id: string; title: string; kind: 'reel' | 'long'; category: string; client: string;
  thumb: string; type: 'iframe' | 'video' | 'link'; src: string; url: string; yt?: boolean;
}

function VideoCard({ c, n, onOpen }: { c: Card; n: number; onOpen: (c: Card) => void }) {
  const [bad, setBad] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  /* image may fail before hydration, so check once mounted */
  useEffect(() => { const i = img.current; if (i && i.complete && i.naturalWidth === 0) setBad(true); }, []);
  return (
    <button type="button" className={'ed-vc ed-rv ' + c.kind} onClick={() => onOpen(c)} aria-label={'Play ' + c.title}>
      <span className="ed-vc-media">
        {c.thumb && !bad ? <img ref={img} src={c.thumb} alt="" loading="lazy" onError={() => setBad(true)} /> : <span className="ed-vc-ph">{c.title.slice(0, 1)}</span>}
        <span className="ed-vc-play">Play ▸</span>
      </span>
      <span className="ed-vc-meta">
        <em>{String(n).padStart(2, '0')}</em>
        <b>{c.title}</b>
        {c.client ? <i>{c.client}</i> : null}
      </span>
    </button>
  );
}

export default function EditClient({ cards, order, empty }: { cards: Card[]; order: string[]; empty: string }) {
  const [filter, setFilter] = useState<string>('all');
  const [open, setOpen] = useState<Card | null>(null);

  /* categories in the admin's order, then any extra ones found on videos */
  const cats = [...order.filter((c) => cards.some((v) => v.category === c))];
  for (const v of cards) if (!cats.includes(v.category)) cats.push(v.category);
  const shown = filter === 'all' ? cats : cats.filter((c) => c === filter);

  /* reveal on scroll */
  useEffect(() => {
    const host = document.querySelector('.ed') as HTMLElement | null;
    if (!host) return;
    host.classList.add('js');
    const els = Array.from(host.querySelectorAll('.ed-rv'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    els.forEach((e) => io.observe(e));
    const t = setTimeout(() => els.forEach((e) => e.classList.add('in')), 2500);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [filter, cards.length]);

  /* nav border + progress */
  useEffect(() => {
    const bar = document.getElementById('ed-prog');
    const top = document.getElementById('ed-top');
    const on = () => {
      const h = document.documentElement;
      const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
      if (top) top.classList.toggle('stuck', h.scrollTop > 12);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  /* modal: Esc + scroll lock */
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open]);

  if (!cards.length) return <p className="ed-empty">{empty}</p>;
  return (
    <div>
      <div className="ed-tabs" role="group" aria-label="Filter by category">
        <button type="button" className={filter === 'all' ? 'on' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All<sup>{cards.length}</sup></button>
        {cats.map((c) => (
          <button key={c} type="button" className={filter === c ? 'on' : ''} aria-pressed={filter === c} onClick={() => setFilter(c)}>{c}<sup>{cards.filter((v) => v.category === c).length}</sup></button>
        ))}
      </div>

      {shown.map((c) => {
        const list = cards.filter((v) => v.category === c);
        return (
          <div className="ed-group" key={c}>
            <div className="ed-gt"><h3>{c}</h3><span>{String(list.length).padStart(2, '0')}</span></div>
            <div className="ed-grid">{list.map((v, i) => <VideoCard key={v.id} c={v} n={i + 1} onOpen={setOpen} />)}</div>
          </div>
        );
      })}

      {open && (
        <div className="ed-modal" role="dialog" aria-modal="true" aria-label={open.title} onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className={'ed-player ' + open.kind}>
            <button type="button" className="ed-x" onClick={() => setOpen(null)} aria-label="Close">Close ✕</button>
            {open.type === 'iframe' ? (
              <div className={'ed-embed' + (open.yt ? ' yt' : '')}>
                <iframe src={open.src} title={open.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              </div>
            ) : open.type === 'video' ? (
              <video src={open.src} controls controlsList="nodownload" autoPlay playsInline />
            ) : (
              <div className="ed-linkout"><p>This link can&apos;t be embedded.</p><a className="ed-btn pri" href={open.src} target="_blank" rel="noreferrer">Open video ↗</a></div>
            )}
            <div className="ed-player-t"><b>{open.title}</b>{open.client ? <span> · {open.client}</span> : null}<span> · {open.category}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
