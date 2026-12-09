'use client';
import { useEffect, useRef, useState } from 'react';

export interface Card {
  id: string; title: string; kind: 'reel' | 'long'; tag: string; client: string;
  thumb: string; type: 'iframe' | 'video' | 'link'; src: string; url: string;
}

const Play = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" /></svg>
);

function VideoCard({ c, onOpen }: { c: Card; onOpen: (c: Card) => void }) {
  const [bad, setBad] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  /* image may fail before hydration, so check once mounted */
  useEffect(() => { const i = img.current; if (i && i.complete && i.naturalWidth === 0) setBad(true); }, []);
  return (
    <button type="button" className={'ed-vc ed-rv ' + c.kind} onClick={() => onOpen(c)} aria-label={'Play ' + c.title}>
      <span className="ed-vc-media">
        {c.thumb && !bad ? <img ref={img} src={c.thumb} alt="" loading="lazy" onError={() => setBad(true)} /> : <span className="ed-vc-ph">{c.title.slice(0, 1)}</span>}
        <span className="ed-vc-shade" />
        <span className="ed-vc-play"><Play /></span>
        {c.tag ? <span className="ed-vc-tag">{c.tag}</span> : null}
      </span>
      <span className="ed-vc-meta"><b>{c.title}</b>{c.client ? <i>{c.client}</i> : null}</span>
    </button>
  );
}

export default function EditClient({ cards, empty }: { cards: Card[]; empty: string }) {
  const [filter, setFilter] = useState<'all' | 'reel' | 'long'>('all');
  const [open, setOpen] = useState<Card | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const reels = cards.filter((c) => c.kind === 'reel');
  const longs = cards.filter((c) => c.kind === 'long');

  /* reveal on scroll */
  useEffect(() => {
    const host = document.querySelector('.ed') as HTMLElement | null;
    if (!host) return;
    host.classList.add('js');
    const els = Array.from(host.querySelectorAll('.ed-rv'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((e) => io.observe(e));
    const t = setTimeout(() => els.forEach((e) => e.classList.add('in')), 2500);
    return () => { io.disconnect(); clearTimeout(t); };
  }, [filter, cards.length]);

  /* nav shadow + progress */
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

  const show = (k: 'reel' | 'long') => filter === 'all' || filter === k;
  return (
    <div ref={root}>
      {cards.length > 0 && (
        <div className="ed-filter ed-rv" role="group" aria-label="Filter videos">
          {([['all', `All (${cards.length})`], ['reel', `Reels (${reels.length})`], ['long', `Long videos (${longs.length})`]] as const).map(([k, l]) => (
            <button key={k} type="button" className={filter === k ? 'on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
      )}
      {cards.length === 0 && <p className="ed-empty">{empty}</p>}
      {show('reel') && reels.length > 0 && (
        <div className="ed-group">
          <h3 className="ed-gt">Reels &amp; Shorts</h3>
          <div className="ed-grid reels">{reels.map((c) => <VideoCard key={c.id} c={c} onOpen={setOpen} />)}</div>
        </div>
      )}
      {show('long') && longs.length > 0 && (
        <div className="ed-group">
          <h3 className="ed-gt">Long videos</h3>
          <div className="ed-grid longs">{longs.map((c) => <VideoCard key={c.id} c={c} onOpen={setOpen} />)}</div>
        </div>
      )}

      {open && (
        <div className="ed-modal" role="dialog" aria-modal="true" aria-label={open.title} onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
          <div className={'ed-player ' + open.kind}>
            <button type="button" className="ed-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
            {open.type === 'iframe' ? (
              <iframe src={open.src} title={open.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : open.type === 'video' ? (
              <video src={open.src} controls autoPlay playsInline />
            ) : (
              <div className="ed-linkout"><p>This link can&apos;t be embedded.</p><a className="ed-btn pri" href={open.src} target="_blank" rel="noreferrer">Open video ↗</a></div>
            )}
            <div className="ed-player-t"><b>{open.title}</b>{open.client ? <span> · {open.client}</span> : null}</div>
          </div>
        </div>
      )}
    </div>
  );
}
