export function makeSnippet(text, terms, maxLen = 260) {
  const lower = text.toLowerCase();
  let idx = Infinity;
  for (const t of terms) {
    const i = lower.indexOf(t.toLowerCase());
    if (i >= 0) idx = Math.min(idx, i);
  }
  if (!isFinite(idx)) idx = 0;
  const start = Math.max(0, idx - 60);
  const snip = text.slice(start, start + maxLen);
  let out = snip;
  for (const t of terms) {
    out = out.replace(new RegExp(`(${t})`, 'ig'), '**$1**');
  }
  return (start > 0 ? '…' : '') + out + (start + maxLen < text.length ? '…' : '');
}