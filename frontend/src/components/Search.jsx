import { useState } from "react";
import { search } from "../api.js";

const METHODS = [
  { id: "retrieve", name: "Vector", about: "Finds passages with a similar meaning." },
  { id: "keyword-search", name: "Keyword", about: "Finds passages containing all of the important words." },
  { id: "hybrid-search", name: "Hybrid", about: "Merges the vector and keyword rankings." },
  { id: "rerank", name: "Reranked", about: "Hybrid results, reordered by Gemini." },
];

function score(method, r) {
  if (method === "retrieve") return `distance ${Number(r.distance).toFixed(3)}`;
  if (method === "keyword-search") return `rank score ${Number(r.keyword_rank).toFixed(3)}`;
  const from = [
    r.vector_rank && `vector #${r.vector_rank}`,
    r.keyword_rank && `keyword #${r.keyword_rank}`,
  ].filter(Boolean).join(", ");
  return `${from}, score ${Number(r.rrf_score).toFixed(4)}`;
}

export default function Search() {
  const [method, setMethod] = useState("hybrid-search");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const about = METHODS.find((m) => m.id === method).about;

  async function run(nextMethod) {
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    setError("");
    try {
      const data = await search(nextMethod, q);
      setResult({ method: nextMethod, question: q, items: data.results });
    } catch (e) {
      setResult(null);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="search">
      <h2>See which passages get found</h2>
      <p className="muted">
        Runs retrieval without writing an answer. Covers the sample documents in the Manual
        pipeline, not your uploads.
      </p>
      <form onSubmit={(e) => { e.preventDefault(); run(method); }}>
        <fieldset className="segmented" disabled={busy}>
          <legend className="sr-only">Search method</legend>
          {METHODS.map((m) => (
            <label key={m.id}>
              <input
                type="radio"
                name="method"
                checked={method === m.id}
                onChange={() => { setMethod(m.id); if (result) run(m.id); }}
              />
              <span>{m.name}</span>
            </label>
          ))}
        </fieldset>
        <p className="muted">{about}</p>
        <div className="entry">
          <input
            type="text"
            aria-label="Search text"
            placeholder="Search the documents"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button className="primary" disabled={busy || !question.trim()}>Search</button>
        </div>
      </form>

      <div aria-live="polite">
        {busy && <p className="working">Searching…</p>}
        {error && <p className="notice error">{error}</p>}
        {!busy && result && result.items.length === 0 && (
          <p className="notice">
            No passages matched “{result.question}”.
            {result.method === "keyword-search" && " Try fewer words, since every one must appear."}
          </p>
        )}
      </div>
      {!busy && result && (
        <ol className="results">
          {result.items.map((r, i) => (
            <li key={i}>
              <p className="result-head">
                <span className="num">{i + 1}</span>
                <span className="source-name">{r.source}</span>
                <span className="muted">chunk {r.chunk_index}, {score(result.method, r)}</span>
              </p>
              <blockquote>{r.content}</blockquote>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
