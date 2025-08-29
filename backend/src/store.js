export const Store = () => {
  const docs = new Map();
  const history = new Map();
  return {
    upsert(doc) { docs.set(doc.id, doc); },
    get(id) { return docs.get(id); },
    all() { return Array.from(docs.values()); },
    addHistory(userId, query) {
      const arr = history.get(userId) || [];
      arr.unshift({ query, ts: Date.now() });
      history.set(userId, arr.slice(0, 50));
    },
    getHistory(userId) { return history.get(userId) || []; }
  };
};