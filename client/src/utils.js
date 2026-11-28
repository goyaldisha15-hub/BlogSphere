export const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(d);
};

export const formatDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export const readingTime = (text = '') =>
  Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 200));

// muted flat tile colour (used when a post has no cover image); lightness comes from the theme
export const tileBg = (str = '') => {
  const h = [...str].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return `hsl(${h} 22% var(--tile-l))`;
};
