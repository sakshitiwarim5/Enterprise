import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';
import { Store } from './store.js';
import { buildLunr, embed, cosine, rrfCombine } from './search.js';
import { loadSampleDocs } from './indexer.js';
import { makeSnippet } from './highlights.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
const log = pino();
const store = Store();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || 'text-embedding-3-small';

for (const d of loadSampleDocs()) store.upsert(d);
let lunrIndex = buildLunr(store.all());
let vectorCache = new Map();

async function ensureDocVector(doc) {
  if (!OPENAI_API_KEY) return null;
  if (vectorCache.has(doc.id)) return vectorCache.get(doc.id);
  const v = await embed(doc.content.slice(0, 6000), OPENAI_API_KEY, EMBEDDING_MODEL);
  vectorCache.set(doc.id, v);
  return v;
}

app.use((req,res,next)=>{ req.id = uuidv4(); next(); });

app.post('/index', async (req, res) => {
  const doc = req.body;
  store.upsert(doc);
  lunrIndex = buildLunr(store.all());
  if (OPENAI_API_KEY) await ensureDocVector(doc).catch(()=>{});
  res.status(202).json({ ok:true });
});

app.get('/suggest', (req,res)=>{
  const q = (req.query.q||'').toString().toLowerCase();
  if (!q) return res.json([]);
  const out = store.all().map(d=>d.title).filter(t=>t.toLowerCase().includes(q)).slice(0,8);
  res.json(out);
});

app.get('/history', (req,res)=>{
  res.json(store.getHistory('demo-user'));
});

app.post('/search', async (req,res)=>{
  const { query, filters = {}, topK = 10 } = req.body;
  if (!query) return res.status(400).json({ error:'query required' });
  store.addHistory('demo-user', query);
  try {
    const bm25Hits = lunrIndex.search(query).map(h=>h.ref);
    let semHits = [];
    if (OPENAI_API_KEY) {
      const qv = await embed(query, OPENAI_API_KEY, EMBEDDING_MODEL);
      const scored = [];
      for (const d of store.all()) {
        const dv = await ensureDocVector(d);
        if (!dv) continue;
        scored.push([d.id, cosine(qv, dv)]);
      }
      semHits = scored.sort((a,b)=>b[1]-a[1]).slice(0, 50).map(([id])=>id);
    }
    const ids = rrfCombine(bm25Hits.slice(0,50), semHits.slice(0,50));
    const terms = query.split(/\s+/).filter(Boolean);
    const results = [];
    for (const id of ids) {
      const d = store.get(id);
      if (!d) continue;
      if (filters.author && d.author !== filters.author) continue;
      if (filters.department && d.department !== filters.department) continue;
      if (filters.type && d.type !== filters.type) continue;
      if (filters.after && new Date(d.createdAt) < new Date(filters.after)) continue;
      const snippet = makeSnippet(d.content, terms);
      results.push({ id: d.id, title: d.title, snippet, meta: { author: d.author, department: d.department, type: d.type, createdAt: d.createdAt } });
      if (results.length >= topK) break;
    }
    res.json({ query, results, facets: buildFacets(store.all()), suggestions: results.slice(0,3).map(r=>`Similar to: ${r.title}`) });
  } catch (e) {
    log.error(e);
    res.status(500).json({ error:'search_failed' });
  }
});

function buildFacets(docs){
  const facet = (key)=>Object.entries(docs.reduce((m,d)=>{ m[d[key]]=(m[d[key]]||0)+1; return m; },{})).map(([v,c])=>({ value:v, count:c })).sort((a,b)=>b.count-a.count);
  return { author: facet('author'), department: facet('department'), type: facet('type') };
}

app.listen(process.env.PORT||4000, ()=>{
  console.log('Search API on http://localhost:'+ (process.env.PORT||4000));
});