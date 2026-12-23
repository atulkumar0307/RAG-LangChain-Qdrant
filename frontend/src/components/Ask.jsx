import { useEffect, useRef, useState } from "react";
import { askLangChain, askManual } from "../api.js";
import Answer from "./Answer.jsx";
import ScopePicker from "./ScopePicker.jsx";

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
      <div className="bubble-row">
        <p className="bubble">{turn.question}</p>
      </div>

      <div className="reply">
        <span className="avatar" aria-hidden="true">AI</span>
        <div className="reply-body">
          <p className="muted turn-meta">
            From {turn.scopeName || (turn.pipeline === "manual" ? "the sample documents" : "all documents")}
            {advanced && ` · ${turn.pipeline === "langchain" ? "LangChain" : "Manual"}`}
          </p>

          {turn.state === "pending" && (
            <p className="working"><span className="dots" aria-hidden="true"><i /><i /><i /></span> Finding the answer in your documents…</p>
          )}
          {turn.state === "error" && (
            <div className="notice error">
              <p>{turn.error}</p>
              <button disabled={busy} onClick={() => onRetry(turn)}>Try again</button>
            </div>
          )}
          {turn.state === "done" && (
            <>
              <Answer text={turn.answer} onCite={cite} sourceCount={turn.sources.length} />
              {turn.sources.length > 0 && (
                <section className="sources" aria-label="Sources">
                  <h3>Sources ({turn.sources.length}) · click to see the original text</h3>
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
                            {advanced && `distance ${Number(source.similarityDistance).toFixed(2)} · `}
                            {openSource === n ? "Hide ▲" : "Show ▼"}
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
        </div>
      </div>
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
            <span className="empty-icon" aria-hidden="true">💬</span>
            <h2>Ask a question about your documents</h2>
            <p className="lead">
              {scope
                ? <>Answers will come only from <strong>{scope.original_name}</strong>.</>
                : documents.length
                  ? "Type your question below. The answer will come from your uploaded documents."
                  : "Upload a document on the left, then ask anything about it."}
            </p>
            {!documents.length && (
              <button className="primary big" disabled={uploading} onClick={onPick}>
                Upload a document
              </button>
            )}
            <p className="try">Or try one of these:</p>
            <ul className="examples">
              {EXAMPLES.map((q) => (
                <li key={q}><button onClick={() => ask(q)}>{q}</button></li>
              ))}
            </ul>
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
            <ScopePicker documents={documents} value={scope?.id ?? null} onChange={onScope} />
          ) : (
            <span className="muted">Sample documents only, not your uploads</span>
          )}
        </div>
        <div className="entry">
          <textarea
            rows={1}
            aria-label="Your question"
            placeholder={scope && pipeline === "langchain" ? `Ask something about ${scope.original_name}` : "Ask anything, e.g. “What is this document about?”"}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(draft);
              }
            }}
          />
          <button className="primary send" disabled={busy || !draft.trim()}>Ask ➜</button>
        </div>
        <p className="composer-hint muted">Press Enter to send · Shift + Enter for a new line</p>
      </form>
    </div>
  );
}
