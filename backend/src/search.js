import lunr from 'lunr';
import axios from 'axios';
export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9);
}
export async function embed(text, apiKey, model) {
  const { data } = await axios.post('https://api.openai.com/v1/embeddings', {
    input: text, model
  }, { headers: { Authorization: `Bearer ${apiKey}` } });
  return data.data[0].embedding;
}
export function buildLunr(docs) {
  return lunr(function() {
    this.ref('id');
    this.field('title');
    this.field('content');
    this.field('author');
    this.field('department');
    this.field('type');
    docs.forEach(d => this.add(d));
  });
}
export function rrfCombine(bm25, sem, k = 60) {
  const scores = new Map();
  const push = (arr, weight=1) => arr.forEach((id, idx) => {
    const s = weight * 1 / (k + idx + 1);
    scores.set(id, (scores.get(id) || 0) + s);
  });
  push(bm25, 0.6); push(sem, 0.8);
  return Array.from(scores.entries()).sort((a,b)=>b[1]-a[1]).map(([id])=>id);
}