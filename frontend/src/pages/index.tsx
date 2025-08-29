import React, { useState } from 'react';
import useSWR from 'swr';

const API = process.env.NEXT_PUBLIC_API || 'http://localhost:4000';

async function post(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

export default function Home() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});

  const search = async () => {
    setLoading(true);
    try {
      const res = await post('/search', { query: q, filters });
      setResults(res.results || []);
    } catch (e) {
      alert('search failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth:900, margin:'40px auto', fontFamily:'Inter, sans-serif' }}>
      <h1>DiscvrAI — Prototype</h1>
      <div style={{ display:'flex', gap:12 }}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search..." style={{ flex:1, padding:10 }} />
        <button onClick={search} style={{ padding:'10px 14px' }}>{loading ? 'Searching...' : 'Search'}</button>
      </div>

      <div style={{ marginTop:20 }}>
        <h3>Filters</h3>
        <label>Department: <input onChange={e=>setFilters(f=>({...f, department: e.target.value}))} /></label>
        <label style={{ marginLeft:10 }}>Author: <input onChange={e=>setFilters(f=>({...f, author: e.target.value}))} /></label>
      </div>

      <div style={{ marginTop:30 }}>
        <h3>Results</h3>
        {results.length===0 && <div>No results</div>}
        {results.map(r=>(
          <div key={r.id} style={{ border:'1px solid #eee', padding:12, marginBottom:8 }}>
            <div style={{ fontWeight:600 }}>{r.title}</div>
            <div style={{ color:'#555' }}>{r.snippet}</div>
            <div style={{ fontSize:12, color:'#888', marginTop:6 }}>{r.meta?.author} • {r.meta?.department} • {new Date(r.meta?.createdAt).toDateString?.()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}