import { useEffect, useRef, useState } from "react";
import { askLangChain, askManual } from "../api.js";
import Answer from "./Answer.jsx";

const EXAMPLES = [
  "What is Redis caching?",
  "How does Node.js handle many requests?",
  "What kind of database is MongoDB?",
];

function Turn({ turn, nameFor, onRetry, busy, advanced }) {
  const [openSource, setOpenSource] = useState(null);
  const refs = useRef({});

  function cite(n) {
    setOpenSource(n);
    refs.current[n]?.scrollIntoView({ block: "nearest" });
    refs.current[n]?.querySelector("summary")?.focus({ preventScroll: true });
  }

  return (
    <article className="turn">
      <h2>{turn.question}</h2>
      <p className="muted turn-meta">
        Asked about {turn.scopeName || (turn.pipeline === "manual" ? "the sample documents" : "all documents")}
        {advanced && ` using ${turn.pipeline === "langchain" ? "LangChain" : "Manual"}`}
      </p>

      {turn.state === "pending" && (
        <p className="working">Reading your documents and writing an answer…</p>
      )}
      {turn.state === "error" && (
        <div className="notice error">
          <p>{turn.error}</p>
          <button disabled={busy} onClick={() => onRetry(turn)}>Ask again</button>
        </div>
      )}
      {turn.state === "done" && (
        <>
          <Answer text={turn.answer} onCite={cite} sourceCount={turn.sources.length} />
          {turn.sources.length > 0 && (
            <section className="sources" aria-label="Where this answer came from">
              <h3>Where this answer came from</h3>
              {turn.sources.map((source, i) => {
                const n = i + 1;
                const name = nameFor(source);
                return source.content ? (
                  <details
                    key={n}
                    ref={(el) => { refs.current[n] = el; }}
                    open={openSource === n}
                  >
                    <summary
                      onClick={(e) => {
                        e.preventDefault();
                        setOpenSource(openSource === n ? null : n);
                      }}
                    >
                      <span className="num">{n}</span>
                      <span className="source-name">{name}</span>
                      <span className="muted">
                        {advanced && `distance ${Number(source.similarityDistance).toFixed(2)}, `}
                        {openSource === n ? "Hide text" : "Show text"}
                      </span>
                    </summary>
                    <blockquote>{source.content}</blockquote>
                  </details>
                ) : (
                  <p key={n} className="source-row">
                    <span className="num">{n}</span>
                    <span className="source-name">{name}</span>
                    {advanced && <span className="muted">chunk {source.chunk_index}</span>}
                  </p>
                );
              })}
            </section>
          )}
        </>
      )}
    </article>
  );
}

export default function Ask({
  advanced, pipeline, onPipeline, documents, scope, onScope, onPick, uploading,
}) {
  const [turns, setTurns] = useState([]);
  const [draft, setDraft] = useState("");
  const nextId = useRef(1);
  const end = useRef(null);
  const busy = turns.some((t) => t.state === "pending");

  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView({ block: "end" });
  }, [turns]);

  const nameFor = (source) =>
    documents.find((d) => d.id === source.documentId)?.original_name ||
    source.filename ||
    String(source.source ?? "Unknown").split(/[\\/]/).pop();

  const patch = (id, change) =>
    setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...change } : t)));

  async function send(turn) {
    try {
      const data =
        turn.pipeline === "langchain"
          ? await askLangChain(turn.question, turn.scopeId)
          : await askManual(turn.question);
      patch(turn.id, { state: "done", answer: data.answer, sources: data.sources });
    } catch (error) {
      patch(turn.id, { state: "error", error: error.message });
    }
  }

  function ask(text) {
    const question = text.trim();
    if (!question || busy) return;
    const scoped = pipeline === "langchain" ? scope : null;
    const turn = {
      id: nextId.current++,
      question,
      pipeline,
      scopeId: scoped?.id,
      scopeName: scoped?.original_name,
      state: "pending",
    };
    setTurns((all) => [...all, turn]);
    setDraft("");
    send(turn);
  }

  function retry(turn) {
    patch(turn.id, { state: "pending" });
    send(turn);
  }

  return (
    <div className="ask">
      <div className="thread">
        {turns.length === 0 && (
          <div className="empty">
            <h2>Get answers from your documents</h2>
            <ol className="steps">
              <li className={documents.length ? "done" : undefined}>
                <h3>Add a document</h3>
                <p>PDF, Word (.docx) or text (.txt), up to 10 MB.</p>
                <button className={documents.length ? undefined : "primary"} disabled={uploading} onClick={onPick}>
                  {documents.length ? "Add another document" : "Choose a file"}
                </button>
              </li>
              <li>
                <h3>Ask a question about it</h3>
                <p>
                  {scope
                    ? <>Type in the box below. The answer will come from <strong>{scope.original_name}</strong>.</>
                    : "Type in the box below, in your own words."}
                </p>
              </li>
              <li>
                <h3>Read the answer and check it</h3>
                <p>Under each answer you can open the <mark>exact text</mark> it came from.</p>
              </li>
            </ol>
            {!documents.length && (
              <>
                <p className="try">No document yet? Try a question on our sample documents:</p>
                <ul>
                  {EXAMPLES.map((q) => (
                    <li key={q}><button onClick={() => ask(q)}>{q}</button></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
        {turns.map((turn) => (
          <Turn key={turn.id} turn={turn} nameFor={nameFor} onRetry={retry} busy={busy} advanced={advanced} />
        ))}
        <div ref={end} />
      </div>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(draft); }}>
        <div className="options">
          {advanced && <fieldset className="segmented">
            <legend className="sr-only">Pipeline</legend>
            {[["langchain", "LangChain"], ["manual", "Manual"]].map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="pipeline"
                  checked={pipeline === value}
                  onChange={() => onPipeline(value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>}
          {pipeline === "langchain" ? (
            <label className="scope">
              <span>Ask about:</span>
              <select value={scope?.id ?? ""} onChange={(e) => onScope(e.target.value || null)}>
                <option value="">All documents</option>
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>{d.original_name}</option>
                ))}
              </select>
            </label>
          ) : (
            <span className="muted">Sample documents only, not your uploads</span>
          )}
        </div>
        <div className="entry">
          <textarea
            rows={1}
            aria-label="Your question"
            placeholder={scope && pipeline === "langchain" ? `Ask something about ${scope.original_name}` : "Type your question here"}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(draft);
              }
            }}
          />
          <button className="primary" disabled={busy || !draft.trim()}>Ask</button>
        </div>
      </form>
    </div>
  );
}
