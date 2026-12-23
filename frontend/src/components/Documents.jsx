import { useState } from "react";
import { deleteDocument, ingestLangChain, ingestManual } from "../api.js";

function formatSize(bytes) {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function Documents({
  open, advanced, documents, status, loadError, busy, run,
  scopeId, onScope, onRefresh, onPick, onDropFile,
}) {
  const [confirming, setConfirming] = useState(null);
  const [dragging, setDragging] = useState(false);

  function start(label, action) {
    setConfirming(null);
    run(label, action);
  }

  return (
    <aside
      id="documents"
      className={`documents${open ? " open" : ""}${dragging ? " dragging" : ""}`}
      aria-label="My documents"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false); }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onDropFile(e.dataTransfer.files[0]);
      }}
    >
      <h2>My documents</h2>
      <button className="add" disabled={!!busy} onClick={onPick}>+ Add a document</button>

      {status === "loading" && <p className="muted">Loading…</p>}
      {status === "error" && (
        <div className="notice error">
          <p>{loadError}</p>
          <button onClick={onRefresh}>Try again</button>
        </div>
      )}
      {status === "ready" && documents.length === 0 && (
        <p className="muted">Documents you add will appear here.</p>
      )}
      {documents.length > 0 && (
        <p className="muted">Click a document to ask about it.</p>
      )}

      <ul className="doc-list">
        {documents.map((doc) => {
          const selected = doc.id === scopeId;
          return (
            <li key={doc.id} className={selected ? "selected" : undefined}>
              <button className="doc" aria-pressed={selected} onClick={() => onScope(selected ? null : doc.id)}>
                <span className="doc-name" title={doc.original_name}>{doc.original_name}</span>
                <span className="muted">
                  {selected ? "Selected" : formatSize(doc.file_size)}
                  {advanced && `, ${plural(doc.total_chunks, "chunk")}`}
                </span>
              </button>
              {confirming === doc.id ? (
                <span className="confirm">
                  <button
                    className="danger"
                    disabled={!!busy}
                    onClick={() => start(`Deleting ${doc.original_name}…`, async () => {
                      await deleteDocument(doc.id);
                      return `${doc.original_name} was deleted.`;
                    })}
                  >
                    Delete
                  </button>
                  <button onClick={() => setConfirming(null)}>Cancel</button>
                </span>
              ) : (
                <button
                  className="quiet"
                  disabled={!!busy}
                  aria-label={`Delete ${doc.original_name}`}
                  onClick={() => setConfirming(doc.id)}
                >
                  Delete
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {advanced && (
        <section className="samples">
          <h2>Sample documents</h2>
          <p className="muted">
            Loads the text files in the backend's documents folder. Needed once per database.
          </p>
          <button
            disabled={!!busy}
            onClick={() => start("Loading samples for LangChain…", async () => {
              const r = await ingestLangChain();
              return `LangChain: ${plural(r.savedChunks, "chunk")} added, ${r.skippedChunks} already there.`;
            })}
          >
            Load for LangChain
          </button>
          {confirming === "manual" ? (
            <div className="notice">
              <p>Loading again adds a second copy of every chunk. Continue only if Manual has no data yet.</p>
              <button
                onClick={() => start("Loading samples for Manual…", async () => {
                  const r = await ingestManual();
                  return `Manual: ${plural(r.savedChunks, "chunk")} added.`;
                })}
              >
                Load anyway
              </button>{" "}
              <button onClick={() => setConfirming(null)}>Cancel</button>
            </div>
          ) : (
            <button disabled={!!busy} onClick={() => setConfirming("manual")}>Load for Manual</button>
          )}
        </section>
      )}
    </aside>
  );
}
