import { cache } from 'react';
import { serverClient } from './supabase';
import { merge } from './merge';
import type { Json } from './defaults';

/* Video-editor site (/edit). Content lives in pf_settings key 'edit'; videos in pf_videos. */

export const DEFAULT_EDIT: Json = {
  brand: 'KS Labib',
  role: 'Video Editor',
  whatsapp: '8801553826344',
  whatsapp_display: '+880 1553-826344',
  whatsapp_message: "Hi! I saw your portfolio and I'd like to talk about a video edit.",
  meta_title: 'KS Labib — Video Editor | Reels, Shorts & Long-form',
  meta_description: 'Video editor for Reels, Shorts, UGC ads and long-form YouTube. Clean cuts, sound design, captions and fast delivery.',
  hero: {
    eyebrow: 'Available for editing work',
    title: 'Edits that keep people watching.',
    sub: 'I cut Reels, Shorts, UGC ads and long-form videos with tight pacing, clean transitions and sound design that lands. Fast turnaround, clear communication.',
    cta1: 'Message on WhatsApp',
    cta2: 'See my work',
    photo: '',
    photo_caption: 'KS Labib',
    photo_sub: 'Video Editor',
  },
  stats: [
    { n: '230K+', l: 'Views on my Shorts' },
    { n: '48h', l: 'Typical turnaround' },
    { n: '2', l: 'Free revision rounds' },
  ],
  work: {
    eyebrow: 'Selected work',
    title: 'Reels & long videos.',
    sub: 'Tap any video to watch it here.',
    empty: 'Videos coming soon.',
  },
  skills: {
    eyebrow: 'What I do',
    title: 'The details that make an edit feel pro.',
    items: [
      { title: 'Cuts & pacing', desc: 'Tight cuts, jump cuts and rhythm that match the music and the story so viewers do not scroll away.' },
      { title: 'Transitions', desc: 'Clean, simple transitions that support the story instead of distracting from it.' },
      { title: 'Sound design', desc: 'SFX, whooshes, risers, music mixing and voice cleanup so it sounds as good as it looks.' },
      { title: 'Captions & text', desc: 'Readable, styled subtitles and on-screen text, built for sound-off viewing.' },
      { title: 'Color & polish', desc: 'Basic color correction and grading so every clip looks consistent.' },
      { title: 'Short-form hooks', desc: 'Strong openings and retention edits for Reels, Shorts and TikTok.' },
    ],
  },
  tools: {
    eyebrow: 'Tools',
    title: 'What I edit with.',
    items: [
      { name: 'Premiere Pro', note: 'Main timeline editor' },
      { name: 'CapCut', note: 'Fast short-form and captions' },
      { name: 'After Effects', note: 'Simple motion graphics' },
      { name: 'Photoshop', note: 'Thumbnails and covers' },
      { name: 'Audition', note: 'Audio cleanup' },
    ],
  },
  process: {
    eyebrow: 'How it works',
    title: 'Simple, fast, no surprises.',
    steps: [
      { t: 'Brief', d: 'You send raw clips and a short note on style, length and references.' },
      { t: 'First cut', d: 'I deliver a first version quickly so you can react to something real.' },
      { t: 'Revisions', d: 'Two rounds of changes are included. Extra rounds are quick and fair.' },
      { t: 'Delivery', d: 'Final files in the right format and ratio for every platform.' },
    ],
  },
  reviews: {
    eyebrow: 'Client reviews',
    title: 'What clients say.',
    items: [
      { name: 'Client name', role: 'YouTube creator', rating: 5, quote: 'Replace this with a real review from the admin panel.', photo: '' },
    ],
  },
  cta: {
    title: "Let's make your next video.",
    sub: 'Send the raw footage and a quick brief on WhatsApp. I reply fast.',
    button: 'Chat on WhatsApp',
  },
  footer: { note: 'Based in Bangladesh. Working with clients worldwide.', dev_link_label: 'Developer portfolio →' },
};

export interface Video {
  id: string;
  title: string;
  kind: 'reel' | 'long';
  url: string;
  thumb: string | null;
  client: string | null;
  tag: string | null;
  featured: boolean;
  sort_order: number;
}

export const getEdit = cache(async function getEdit(): Promise<Json> {
  try {
    const { data } = await serverClient().from('pf_settings').select('value').eq('key', 'edit').maybeSingle();
    if (data?.value) return merge(DEFAULT_EDIT, data.value);
  } catch (e) {
    console.error('[edit] content', (e as Error).message);
  }
  return DEFAULT_EDIT;
});

export async function getVideos(): Promise<Video[]> {
  try {
    const { data, error } = await serverClient()
      .from('pf_videos')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []) as Video[];
  } catch (e) {
    console.error('[edit] videos', (e as Error).message);
    return [];
  }
}

export interface Embed { type: 'iframe' | 'video' | 'link'; src: string; thumb: string }

/** Turn a pasted video link into something we can embed and a thumbnail when possible. */
export function parseVideo(url: string): Embed {
  const u = (url || '').trim();
  let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (m) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (m) return { type: 'iframe', src: `https://player.vimeo.com/video/${m[1]}?autoplay=1`, thumb: '' };
  m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/i);
  if (m) return { type: 'iframe', src: `https://drive.google.com/file/d/${m[1]}/preview`, thumb: `https://drive.google.com/thumbnail?id=${m[1]}&sz=w800` };
  if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) return { type: 'video', src: u, thumb: '' };
  return { type: 'link', src: u, thumb: '' };
}

export const waLink = (e: Json, text?: string) =>
  `https://wa.me/${String(e.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(text ?? e.whatsapp_message ?? '')}`;
